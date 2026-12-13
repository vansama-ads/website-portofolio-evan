export function triggerDownload(url: string, fileName?: string) {
  if (!url) return
  const link = document.createElement('a')
  link.href = url
  if (fileName) {
    link.download = fileName
  } else {
    const last = url.split('/').pop()
    link.download = last || 'download.pdf'
  }
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
