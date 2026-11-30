export function loadPterosaurMotion(id: string) {
  if (id === 'tupandactylus' || id === 'rhamphorhynchus') {
    return import('./pterosaur-motion')
  }
  return null
}
