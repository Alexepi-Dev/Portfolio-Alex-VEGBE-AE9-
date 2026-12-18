export function getScrollProgress(scrollY, viewportHeight, pageHeight) {
  const scrollableHeight = Math.max(0, pageHeight - viewportHeight)
  if (scrollableHeight === 0) return 0
  return Math.min(1, Math.max(0, scrollY / scrollableHeight))
}
