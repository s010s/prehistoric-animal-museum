interface NetworkInformation {
  readonly effectiveType?: string
  readonly saveData?: boolean
}

interface NavigatorWithConnection extends Navigator {
  readonly connection?: NetworkInformation
}

type OptionalPreloadPolicy = 'all' | 'images-only' | 'none'

export function readOptionalPreloadPolicy(): OptionalPreloadPolicy {
  const connection = (navigator as NavigatorWithConnection).connection
  if (connection?.saveData === true) {
    return 'none'
  }
  return ['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '')
    ? 'images-only'
    : 'all'
}
