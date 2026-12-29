import {
  Blocks,
  Contact,
  FolderOpen,
  KeyRound,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Table2,
  Users,
  type LucideIcon,
} from 'lucide-react'

export interface MenuItem {
  /** Also the page title: a menu entry and its page always share the name. */
  title: string
  href: string
  icon: LucideIcon
  /** Same permission the route requires. */
  permission?: string
  /** Pages below this one, for the breadcrumb. */
  pages?: { path: RegExp; title: string }[]
}

export interface MenuGroup {
  /**
   * What the entries act on. `workspace` data follows the active workspace;
   * `application` data is shared by all of them.
   */
  scope: 'workspace' | 'application' | 'account' | 'development'
  label: string
  items: MenuItem[]
}

export const MENU: MenuGroup[] = [
  {
    scope: 'workspace',
    label: 'Workspace',
    items: [
      {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
        permission: 'dashboard.read',
      },
      { title: 'Files', href: '/files', icon: FolderOpen, permission: 'files.list' },
      { title: 'Members', href: '/members', icon: Contact },
    ],
  },
  {
    scope: 'application',
    label: 'All workspaces',
    items: [
      {
        title: 'Users',
        href: '/users',
        icon: Users,
        permission: 'users.list',
        pages: [
          { path: /^\/users\/create$/, title: 'New user' },
          { path: /^\/users\/\d+\/edit$/, title: 'Edit user' },
        ],
      },
      { title: 'Roles', href: '/roles', icon: ShieldCheck, permission: 'roles.list' },
      {
        title: 'Permissions',
        href: '/permissions',
        icon: KeyRound,
        permission: 'permissions.list',
      },
    ],
  },
  {
    scope: 'account',
    label: 'Account',
    items: [{ title: 'Settings', href: '/settings', icon: Settings }],
  },
  {
    scope: 'development',
    label: 'Development',
    items: [
      { title: 'Components', href: '/ui-demo', icon: Blocks },
      { title: 'Data grid', href: '/data-grid-demo', icon: Table2 },
    ],
  },
]

const pathOf = (url: string) => url.split(/[?#]/)[0]

export function isActive(url: string, href: string): boolean {
  const path = pathOf(url)
  return path === href || path.startsWith(`${href}/`)
}

/** Where a URL sits in the menu: its group, its entry and the sub-page, if any. */
export function locate(url: string) {
  for (const group of MENU) {
    const item = group.items.find((entry) => isActive(url, entry.href))
    if (item) {
      return { group, item, page: item.pages?.find(({ path }) => path.test(pathOf(url))) ?? null }
    }
  }
  return null
}
