const common = {
  appVersion: 'CourseFlow v',
  actions: {
    add: 'Add',
    cancel: 'Cancel',
    clear: 'Clear',
    close: 'Close',
    confirm: 'Confirm',
    continue: 'Continue',
    delete: 'Delete',
    duplicate: 'Duplicate',
    remove: 'Remove',
    save: 'Save',
    update: 'Update'
  },
  labels: {
    all: 'All',
    archived: 'Archived',
    close: 'Close',
    deletedSuffix: 'deleted',
    favourite: 'Favourite',
    filter: 'Filter',
    find: 'Find',
    none: 'None',
    sort: 'Sort',
    untitled: 'Untitled'
  },
  navigation: {
    home: 'Home',
    myLibrary: 'My library',
    explore: 'Explore',
    favourites: 'Favourites',
    viewAll: 'View all',
    helpSupport: 'Help and Support',
    collapseSidebar: 'Collapse sidebar',
    profile: 'Profile',
    passwordReset: 'Password reset',
    notificationsEmpty: 'No new notifications',
    notificationsCount: 'Show {{count}} new notifications',
    notificationSettings: 'Notification settings',
    signOut: 'Sign out',
    addMenu: 'Add menu',
    project: 'Project',
    accountMenu: 'Current user account'
  },
  favourites: {
    added: 'Added to your favourites',
    removed: 'Removed from your favourites',
    updateFailed: 'Favourite status could not be updated.'
  },
  cards: {
    ownedBy: 'Owned by {{name}}',
    linkedWorkflowWarning:
      'Linking the same workflow to multiple nodes can reduce readability when parent and child workflow outcomes are associated.',
    alreadyInUse: 'Already in use'
  },
  lifecycle: {
    restored: 'Your {{object}} was restored.',
    parentRestored: 'Your project was restored.',
    permanentlyDeleted: 'Your {{object}} was permanently deleted.',
    restoreProject: 'Restore project',
    restore: 'Restore',
    deletePermanently: 'Delete permanently',
    restoreParentTitle: 'Restore parent project',
    permanentlyDeleteTitle: 'Permanently delete {{object}}',
    restoreParentWarning:
      'This workflow belongs to an archived project. Restore the project and all of its workflows?',
    permanentlyDeleteWarning:
      'This {{object}} will be permanently deleted and cannot be recovered.',
    deleteObject: 'Delete {{object}}',
    object: { project: 'project', workflow: 'workflow' }
  },
  loading: 'Loading…',
  language: {
    english: 'English',
    french: 'French'
  },
  duration: {
    hours: 'Hours',
    hourUnit: 'h',
    minutes: 'Minutes',
    hoursInvalid: 'Enter a whole number of hours.',
    minutesInvalid: 'Enter minutes from 0 to 59.'
  },
  credits: {
    invalid:
      'Enter a value from 0 to 99,999,999.99 with up to two decimal places.'
  },
  errors: {
    unexpected: 'Something went wrong. Please try again.',
    requestFailed: 'The request could not be completed.',
    routeFailed: 'This page could not be displayed.'
  },
  fileUpload: {
    clickToUpload: 'Click to upload',
    dragAndDrop: 'or drag and drop',
    removeFile: 'Remove file',
    uploadFailed: 'Upload failed',
    fileTooLarge: 'File too large',
    fileTooSmall: 'File too small',
    invalidType: 'Unsupported file type',
    tooManyFiles: 'Too many files',
    rejected: 'File could not be accepted',
    fileSize: '{{size}} {{unit}}',
    units: {
      kilobytes: 'KB',
      megabytes: 'MB'
    },
    complete: 'Complete',
    loading: 'Loading',
    failed: 'Failed'
  },
  messages: {
    success: 'Success!'
  },
  access: {
    projectArchived: 'This project has been archived.',
    workflowArchived: 'This workflow has been archived.',
    projectDenied: 'You do not have access to this project.',
    workflowDenied: 'You do not have access to this workflow.'
  },
  editLock: {
    currentlyEditing: '{{displayName}} is currently editing',
    takeoverAction: 'Take over editing',
    takeoverTitle: 'Take over editing?',
    takeoverMessage:
      '{{displayName}} is currently editing this document. Taking over will unlock the file for you and switch {{displayName}} to read-only mode.',
    takenOver:
      '{{displayName}} took over editing and you are now in read-only mode.',
    unavailable: 'Editing is temporarily unavailable. Please try again.',
    projectConflict:
      'This project is currently being edited by {{displayName}}. Your changes were not saved.',
    workflowConflict:
      'This workflow is currently being edited by {{displayName}}. Your changes were not saved.',
    expired:
      'Your edit lock has expired. Your changes were not saved. Refresh the page to continue editing.'
  },
  examples: {
    greeting: 'Hello, {{name}}',
    selectedItem_one: '{{count}} item selected',
    selectedItem_other: '{{count}} items selected'
  }
} as const

export default common
