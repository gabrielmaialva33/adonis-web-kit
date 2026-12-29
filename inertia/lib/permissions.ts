export interface PermissionLike {
  resource: string
}

/** Groups permissions by the resource they protect, in alphabetical order. */
export function groupByResource<T extends PermissionLike>(permissions: T[]): [string, T[]][] {
  const groups = new Map<string, T[]>()
  for (const permission of permissions) {
    const group = groups.get(permission.resource)
    if (group) group.push(permission)
    else groups.set(permission.resource, [permission])
  }
  return [...groups].sort(([a], [b]) => a.localeCompare(b))
}
