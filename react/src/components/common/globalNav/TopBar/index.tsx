import { logoutRequest } from '@cf/api/auth'
import { clearAccessToken } from '@cf/api/authToken'
import { WorkflowTypeIn } from '@cf/api/gen'
import { listMyNotificationsOptions } from '@cf/api/gen/@tanstack/react-query.gen'
import { DialogMode, useDialog } from '@cf/hooks/useDialog'
import { CFRoutes } from '@cf/router/appRoutes'
import { MenuItemType, SimpleMenu } from '@cfComponents/menu/Menu'
import ReturnLinks from '@cfPages/Workflow/WorkflowTabs/components/ReturnLinks'
import AccountCircle from '@mui/icons-material/AccountCircle'
import AddCircleIcon from '@mui/icons-material/AddCircle'
import LogoutIcon from '@mui/icons-material/Logout'
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded'
import AppBar from '@mui/material/AppBar'
import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Toolbar from '@mui/material/Toolbar'
import { useQuery } from '@tanstack/react-query'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Link as RouterLink } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'

import * as SC from './styles'

const AddMenu = ({ show = true }) => {
  const { t } = useTranslation(['common', 'workflow'])
  const { dispatch } = useDialog()

  if (!show) {
    return
  }

  const header: MenuItemType = {
    iconButton: {
      icon: <AddCircleIcon />,
      'aria-label': t('common:navigation.addMenu'),
      'aria-controls': 'add-menu',
      'aria-haspopup': 'true',
      color: 'primary',
      size: 'large'
    },
    show: true
  }

  const menuItems: MenuItemType[] = [
    {
      content: t('common:navigation.project'),
      action: () => dispatch(DialogMode.PROJECT_CREATE),
      show: true
    },
    {
      content: t('workflow:type.program'),
      action: () =>
        dispatch(DialogMode.WORKFLOW_CREATE, {
          workflowType: WorkflowTypeIn.PROGRAM
        }),
      show: true
    },
    {
      content: t('workflow:type.course'),
      action: () =>
        dispatch(DialogMode.WORKFLOW_CREATE, {
          workflowType: WorkflowTypeIn.COURSE
        }),
      show: true
    },
    {
      content: t('workflow:type.activity'),
      action: () =>
        dispatch(DialogMode.WORKFLOW_CREATE, {
          workflowType: WorkflowTypeIn.ACTIVITY
        }),
      show: true
    }
  ]

  return <SimpleMenu id="add-menu" header={header} menuItems={menuItems} />
}

const NotificationsButton = () => {
  const { t } = useTranslation('notifications')
  const { data, isLoading } = useQuery({
    ...listMyNotificationsOptions({
      query: { page: 1, page_size: 10 }
    }),
    refetchInterval: 15000
  })

  const unreadCount = isLoading ? 0 : (data?.meta.unreadCount ?? 0)

  return (
    <IconButton
      to={CFRoutes.NOTIFICATIONS}
      component={RouterLink}
      size="large"
      aria-label={
        unreadCount >= 1
          ? t('hasUnread', { count: unreadCount })
          : t('zeroUnread')
      }
      aria-haspopup={false}
    >
      <Badge badgeContent={unreadCount} color="primary">
        <NotificationsRoundedIcon />
      </Badge>
    </IconButton>
  )
}

const AccountMenu = () => {
  const { t } = useTranslation(['common'])
  const navigate = useNavigate()

  const handleLogout = useCallback(() => {
    logoutRequest().then(() => {
      clearAccessToken()
      window.location.pathname = '/login'
    })
  }, [])

  const header: MenuItemType = {
    iconButton: {
      icon: <AccountCircle />,
      'aria-label': t('common:navigation.accountMenu'),
      'aria-controls': 'account-menu',
      'aria-haspopup': 'true',
      size: 'large'
    },
    show: true
  }

  const menuItems: MenuItemType[] = [
    {
      content: t('common:navigation.profile'),
      action: () => navigate(CFRoutes.PROFILE_SETTINGS),
      show: true
    },
    {
      content: t('common:navigation.passwordReset'),
      action: () => navigate(CFRoutes.PASSWORD_RESET),
      show: true
    },
    {
      content: t('common:navigation.notificationSettings'),
      action: () => navigate(CFRoutes.NOTIFICATIONS_SETTINGS),
      show: true,
      separator: true
    },
    {
      content: t('common:navigation.signOut'),
      action: handleLogout,
      icon: <LogoutIcon />,
      showIconInList: true,
      show: true
    }
  ]
  return (
    <SimpleMenu id={'account-menu'} header={header} menuItems={menuItems} />
  )
}

const TopBar = () => (
  <SC.TopBarWrap data-test-id="top-bar">
    <AppBar position="static">
      <Toolbar variant="dense">
        <ReturnLinks />
        <Box style={{ flexGrow: 1 }} className="title" />
        <Stack direction="row" spacing={1}>
          <AddMenu />
          <NotificationsButton />
          <AccountMenu />
        </Stack>
      </Toolbar>
    </AppBar>
  </SC.TopBarWrap>
)

export default TopBar
