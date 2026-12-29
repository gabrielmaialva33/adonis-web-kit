const appName = import.meta.env.VITE_APP_NAME || 'Adonis Web Kit'

/** "Users - Adonis Web Kit"; a page whose title already names the app is left alone. */
export function pageTitle(title: string): string {
  return !title || title.includes(appName) ? title || appName : `${title} - ${appName}`
}
