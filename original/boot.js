const loading = document.getElementById('studio-loading')
try {
  await import('./offline.js')
  loading.remove()
} catch (error) {
  console.error('sutajio startup failed', error)
  loading.querySelector('span').textContent =
    'Could not open sutajio. Check your connection and allow site storage in your browser.'
  const retry = loading.querySelector('button')
  retry.hidden = false
  retry.onclick = () => location.reload()
}
