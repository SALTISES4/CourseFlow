/**
 * Notifications inbox (current user).
 *
 * Data & behavior:
 * - List load: GET `/api/user/me/notifications?page=&page_size=` (both query params; **1-based** `page`).
 * - Backend returns `{ items, meta }` where `meta` includes `total`, `total_pages`, `current_page`,
 *   `page_size`, and `unread_count` (unread is across the full inbox, not only the current page).
 * - Rows are rendered from `items` as returned for that page — no client-side slicing of a full list.
 * - Local UI state: current `page` (1-based, aligned with API and MUI Pagination), menu anchor, selected row.
 * - If the server clamps `page` (e.g. after a delete), `meta.current_page` is synced into local state.
 * - Mutations invalidate all `listMyNotifications` queries so the current page refetches.
 *
 * New rows use `message_code` plus `message_params`; pre-migration rows may
 * carry `legacy_message` until they age out of the inbox.
 */
import {
  deleteOneNotificationMutation,
  listMyNotificationsOptions,
  markAllMyNotificationsAsReadMutation,
  markOneNotificationAsReadMutation
} from '@cf/api/gen/@tanstack/react-query.gen'
import type { NotificationItemOut } from '@cf/api/gen/types.gen'
import { normalizeLocale } from '@cf/i18n'
import ThemeHelper from '@cf/utility/ThemeHelper.class'
import Loader from '@cfComponents/UIPrimitives/Loader'
import * as SCCommon from '@cfMUI/helper'
import DotsIcon from '@mui/icons-material/MoreHoriz'
import Avatar from '@mui/material/Avatar'
import Badge from '@mui/material/Badge'
import IconButton from '@mui/material/IconButton'
import Link from '@mui/material/Link'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import {
  type QueryClient,
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query'
import { FormatDistanceStrictUnit, formatDistanceToNowStrict } from 'date-fns'
import { enCA, enUS, fr } from 'date-fns/locale'
import { TFunction } from 'i18next'
import { type MouseEvent, useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import * as SC from './style'
const PAGE_SIZE = 10

const invalidateAllNotificationListQueries = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({
    predicate: (q) => {
      const head = q.queryKey[0]
      return (
        head != null &&
        typeof head === 'object' &&
        '_id' in head &&
        (head as { _id: string })._id === 'listMyNotifications'
      )
    }
  })

function formatPrettyDate(
  date: string,
  locale = enUS,
  t: TFunction<readonly ['notifications', 'common'], undefined>
): string {
  const diff = Date.now() - new Date(date).getTime()

  const minute = 60_000
  const hour = 60 * minute
  const day = 24 * hour
  const week = 7 * day
  const year = 52 * week

  if (diff < minute) {
    return t('notifications:justNow')
  }

  let timeUnit: FormatDistanceStrictUnit | null = null

  if (diff < hour) {
    timeUnit = 'minute'
  }

  if (diff >= hour && diff < day) {
    timeUnit = 'hour'
  }

  if (diff >= day && diff < week) {
    timeUnit = 'day'
  }

  if (diff >= year) {
    timeUnit = 'year'
  }

  if (timeUnit) {
    return formatDistanceToNowStrict(date, {
      unit: timeUnit,
      locale,
      addSuffix: true
    })
  }

  // custom format for the weeks since date-fns unit doesn't support it
  const weeks = Math.floor(diff / week)
  return t('notifications:weekAgo', { count: weeks })
}

const NotificationsPage = (): JSX.Element => {
  const { t, i18n } = useTranslation(['notifications', 'common'])
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)

  const { data, isLoading, isError } = useQuery({
    ...listMyNotificationsOptions({
      query: { page, page_size: PAGE_SIZE }
    }),
    refetchInterval: 15000
  })

  const meta = data?.meta

  useEffect(() => {
    if (!meta) {
      return
    }

    if (meta.currentPage !== page) {
      setPage(meta.currentPage)
    }
  }, [meta, page])

  const markAllMutation = useMutation({
    ...markAllMyNotificationsAsReadMutation(),
    onSuccess: () => {
      void invalidateAllNotificationListQueries(queryClient)
    }
  })

  const markOneMutation = useMutation({
    ...markOneNotificationAsReadMutation(),
    onSuccess: () => {
      void invalidateAllNotificationListQueries(queryClient)
    }
  })

  const deleteMutation = useMutation({
    ...deleteOneNotificationMutation(),
    onSuccess: () => {
      void invalidateAllNotificationListQueries(queryClient)
    }
  })

  const [pageState, setPageState] = useState<{
    menuAnchor: HTMLElement | null
    notification: NotificationItemOut | null
  }>({
    menuAnchor: null,
    notification: null
  })

  const items = data?.items ?? []
  const locale = normalizeLocale(i18n.resolvedLanguage)
  const locales = {
    'en-CA': enCA,
    'fr-CA': fr
  }

  const formatMessage = (notification: NotificationItemOut): string => {
    if (notification.messageCode) {
      const key = `messages.${notification.messageCode}`
      return i18n.t(key, {
        ns: 'notifications',
        defaultValue: t('notifications:messageUnavailable'),
        ...notification.messageParams
      })
    }

    // Existing persisted prose remains readable, but new producers cannot use it.
    return notification.legacyMessage ?? t('notifications:messageUnavailable')
  }

  const handleMenuOpen = useCallback(
    (event: MouseEvent<HTMLElement>, notification: NotificationItemOut) => {
      event.stopPropagation()

      event.currentTarget.setAttribute('aria-controls', 'notification-men')
      event.currentTarget.setAttribute('aria-expanded', 'true')

      setPageState((prev) => ({
        ...prev,
        notification,
        menuAnchor: event.currentTarget
      }))
    },
    []
  )

  const handleMenuClose = useCallback(() => {
    const anchor = pageState.menuAnchor
    if (!anchor) {
      return
    }

    anchor.removeAttribute('aria-controls')
    anchor.setAttribute('aria-expanded', 'false')
    setPageState((state) => ({
      ...state,
      notification: null,
      menuAnchor: null
    }))
  }, [pageState.menuAnchor])

  const onMarkAsReadClick = useCallback(
    (notification: NotificationItemOut) => {
      return () => {
        markOneMutation.mutate(
          { path: { uuid: String(notification.uuid) } },
          { onSettled: () => handleMenuClose() }
        )
      }
    },
    [markOneMutation, handleMenuClose]
  )

  const onDeleteClick = useCallback(() => {
    const { notification } = pageState
    if (!notification) {
      return
    }
    deleteMutation.mutate(
      { path: { uuid: notification.uuid } },
      { onSettled: () => handleMenuClose() }
    )
  }, [deleteMutation, handleMenuClose, pageState])

  const onMarkAllAsReadClick = useCallback(
    (e: MouseEvent) => {
      e.preventDefault()
      markAllMutation.mutate({})
    },
    [markAllMutation]
  )

  const onPaginationChange = useCallback((_e: unknown, nextPage: number) => {
    setPage(nextPage)
  }, [])

  if (isLoading) {
    return <Loader />
  }

  if (isError) {
    return <div>{t('notifications:loadFailed')}</div>
  }

  if (!meta || meta.total === 0) {
    return (
      <SCCommon.OuterContentWrap>
        <SC.NotificationsWrap>
          <SC.NotificationsHeader>
            <Typography variant="h1">{t('notifications:title')}</Typography>
            <Typography sx={{ marginTop: 3 }}>
              {t('notifications:empty')}
            </Typography>
          </SC.NotificationsHeader>
        </SC.NotificationsWrap>
      </SCCommon.OuterContentWrap>
    )
  }

  return (
    <SCCommon.OuterContentWrap>
      <SC.NotificationsWrap>
        <SC.NotificationsHeader>
          <Typography variant="h1">{t('notifications:title')}</Typography>
          {meta.unreadCount > 0 && (
            <SC.MarkAsRead>
              <Link href="#" underline="always" onClick={onMarkAllAsReadClick}>
                {t('notifications:markAllAsRead')}
              </Link>
            </SC.MarkAsRead>
          )}
        </SC.NotificationsHeader>

        <SC.NotificationsList>
          {items.map((n) => (
            <SC.StyledListItem
              key={String(n.uuid)}
              alignItems="flex-start"
              onClick={onMarkAsReadClick(n)}
              sx={{
                backgroundColor: !n.isRead ? 'courseflow.lightest' : null
              }}
              secondaryAction={
                <IconButton
                  onClick={(e) => handleMenuOpen(e, n)}
                  aria-label={t('notifications:showMenu')}
                  aria-haspopup="true"
                >
                  <DotsIcon />
                </IconButton>
              }
            >
              <ListItemButton>
                {!n.isRead && <Badge color="primary" variant="dot" />}
                <ListItemAvatar>
                  <Avatar alt={n.triggeredBy ?? ''}>
                    {n.triggeredBy &&
                      ThemeHelper.getInitials(n.triggeredBy).toUpperCase()}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={[
                    n.triggeredBy,
                    '•',
                    formatPrettyDate(n.dateCreated, locales[locale] ?? enUS, t)
                  ].join(' ')}
                  secondary={
                    <Typography
                      sx={{ display: 'inline' }}
                      component="span"
                      variant="body2"
                      color="text.primary"
                    >
                      {formatMessage(n)}
                    </Typography>
                  }
                />
              </ListItemButton>
            </SC.StyledListItem>
          ))}
        </SC.NotificationsList>

        <Menu
          id="notification-menu"
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right'
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right'
          }}
          anchorEl={pageState.menuAnchor}
          open={!!pageState.menuAnchor}
          onClose={handleMenuClose}
          MenuListProps={{
            'aria-label': t('notifications:options')
          }}
        >
          {pageState.notification && !pageState.notification.isRead && (
            <MenuItem onClick={onMarkAsReadClick(pageState.notification)}>
              {t('notifications:markAsRead')}
            </MenuItem>
          )}
          <MenuItem onClick={onDeleteClick}>
            {t('common:actions.delete')}
          </MenuItem>
        </Menu>
      </SC.NotificationsWrap>

      {meta.totalPages > 1 && (
        <SC.StyledPagination
          count={meta.totalPages}
          page={page}
          onChange={onPaginationChange}
          showFirstButton
          showLastButton
        />
      )}
    </SCCommon.OuterContentWrap>
  )
}

export default NotificationsPage
