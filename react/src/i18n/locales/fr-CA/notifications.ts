import type { LocaleResourceShape } from '../../resourceShape'
import type notifications from '../en-CA/notifications'

const notificationsFr = {
  title: 'Notifications',
  empty: 'Vous n’avez pas encore de notifications.',
  justNow: 'À l’instant',
  zeroUnread: 'Aucune nouvelle notification',
  hasUnread: 'Afficher les notifications ({{count}} à lire)',
  weekAgo_one: 'Il y a {{count}} semaine',
  weekAgo_other: 'Il y a {{count}} semaines',
  markAllAsRead: 'Tout marquer comme lu',
  markAsRead: 'Marquer comme lu',
  showMenu: 'Afficher le menu des notifications',
  options: 'Options de notification',
  loadFailed: 'Les notifications n’ont pas pu être chargées.',
  messageUnavailable: 'Cette notification n’est pas disponible.',
  messages: {
    'project.shared': 'Le projet « {{projectTitle}} » a été partagé avec vous.',
    'project.contributor_added':
      'Votre accès au projet « {{projectTitle}} » a été ajouté.',
    'project.contributor_removed':
      'Votre accès au projet « {{projectTitle}} » a été retiré.'
  }
} as const satisfies LocaleResourceShape<typeof notifications>

export default notificationsFr
