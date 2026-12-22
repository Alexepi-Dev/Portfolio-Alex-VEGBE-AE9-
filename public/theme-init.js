try {
  const saved = localStorage.getItem('theme')
  const theme = saved === 'dark' || saved === 'light' ? saved : 'light'
  document.documentElement.setAttribute('data-theme', theme)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#070d22' : '#fbf8f4')
} catch {
  document.documentElement.setAttribute('data-theme', 'light')
}
