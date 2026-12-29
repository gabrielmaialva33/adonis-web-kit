import { useSyncExternalStore } from 'react'

/** Also read by the inline script in resources/views/inertia_layout.edge. */
const STORAGE_KEY = 'sidebar'
const COLLAPSED = 'collapsed'

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function isCollapsed() {
  return document.documentElement.dataset.sidebar === COLLAPSED
}

function toggle() {
  const collapsed = !isCollapsed()
  if (collapsed) document.documentElement.dataset.sidebar = COLLAPSED
  else delete document.documentElement.dataset.sidebar

  try {
    localStorage.setItem(STORAGE_KEY, collapsed ? COLLAPSED : 'expanded')
  } catch {
    // Storage is unavailable: the choice lasts until the next full page load.
  }
  listeners.forEach((listener) => listener())
}

/**
 * Desktop sidebar state. It lives on `<html data-sidebar>` and CSS does the
 * rest (`rail:` variant, `--sidebar-width`), so a reload never flashes the
 * expanded sidebar before collapsing it.
 */
export function useSidebar() {
  const collapsed = useSyncExternalStore(subscribe, isCollapsed, () => false)
  return { collapsed, toggle }
}
