/** Polite screen-reader announcement via the single live region in App. */
export function announce(message: string) {
  const el = document.getElementById('sr-live')
  if (!el) return
  el.textContent = ''
  // Next frame so repeated identical messages are still announced.
  requestAnimationFrame(() => {
    el.textContent = message
  })
}
