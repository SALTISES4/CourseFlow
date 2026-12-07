const notifications = {
  title: 'Notifications',
  empty: 'You have no notifications yet.',
  markAllAsRead: 'Mark all as read',
  markAsRead: 'Mark as read',
  showMenu: 'Show notifications menu',
  options: 'Notification options',
  loadFailed: 'Notifications could not be loaded.',
  messageUnavailable: 'This notification is unavailable.',
  messages: {
    'project.shared': 'The project “{{projectTitle}}” was shared with you.',
    'project.contributor_added':
      'You were added to the project “{{projectTitle}}”.',
    'project.contributor_removed':
      'You were removed from the project “{{projectTitle}}”.'
  }
} as const

export default notifications
