import React, { useState } from 'react'
import FormatSelector from './FormatSelector.jsx'

const TYPE_MP4 = 'MP4'
const TYPE_MP3 = 'MP3'

export default function DownloadForm() {
  const [url, setUrl] = useState('')
  const [formatType, setFormatType] = useState(TYPE_MP4)
  const [formats, setFormats] = useState([]) // { id, label }
  const [selectedFormatId, setSelectedFormatId] = useState('')
  const [loadingFormats, setLoadingFormats] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [status, setStatus] = useState('')

  const handleFetchFormats = async () => {
    if (!url.trim()) {
      setStatus('Please enter a YouTube link.')
      return
    }

    setStatus('')
    setLoadingFormats(true)
    setFormats([])
    setSelectedFormatId('')

    try {
      // 🔗 Placeholder API call — you must implement /api/formats
      // on your backend to return { formats: [{ id, label }, ...] }.
      const res = await fetch('/api/formats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, type: formatType })
      })

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
      }

      const data = await res.json()
      setFormats(data.formats || [])

      if (!data.formats || data.formats.length === 0) {
        setStatus('No formats found for this video.')
      } else {
        setStatus(`Found ${data.formats.length} formats.`)
      }
    } catch (err) {
      console.error(err)
      setStatus('Failed to fetch formats. Check your backend or the URL.')
    } finally {
      setLoadingFormats(false)
    }
  }

  const handleDownload = async () => {
    if (!url.trim()) {
      setStatus('Enter a YouTube link before downloading.')
      return
    }
    if (!selectedFormatId) {
      setStatus('Select a resolution/bitrate first.')
      return
    }

    setStatus('')
    setDownloading(true)

    try {
      // 🔗 Placeholder: You have two options:
      // 1) Trigger a browser download via a GET endpoint:
      //    window.location.href = `/api/download?url=...&formatId=...&type=...`
      //
      // 2) Stream a file as a blob and use a hidden link to save it.
      //
      // Here we'll demonstrate option 2 in generic form.

      const res = await fetch('/api/download', {
        method: 'POST',
        body: JSON.stringify({
          url,
          formatId: selectedFormatId,
          type: formatType
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
      }

      // Expecting the backend to return a binary file (e.g. mp3/mp4)
      const blob = await res.blob()
      const contentDisposition = res.headers.get('Content-Disposition') || ''
      let filename = 'download'

      // Try to parse filename from headers: attachment; filename="something.mp4"
      const match = contentDisposition.match(/filename="(.+?)"/)
      if (match && match[1]) {
        filename = match[1]
      } else {
        filename += formatType === TYPE_MP4 ? '.mp4' : '.mp3'
      }

      const urlObject = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = urlObject
      a.download = filename
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(urlObject)

      setStatus('Download started.')
    } catch (err) {
      console.error(err)
      setStatus('Download failed. Check your backend and server logs.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="download-form">
      <label className="field-label" htmlFor="yt-url">
        YouTube Link
      </label>
      <input
        id="yt-url"
        className="text-input"
        type="url"
        placeholder="https://www.youtube.com/watch?v=..."
        value={url}
        onChange={(e) => setUrl(e.target.value)}
      />

      <div className="format-type-toggle" aria-label="Format type">
        <button
          type="button"
          className={`toggle-btn ${formatType === TYPE_MP4 ? 'active' : ''}`}
          onClick={() => setFormatType(TYPE_MP4)}
        >
          MP4 (Video)
        </button>
        <button
          type="button"
          className={`toggle-btn ${formatType === TYPE_MP3 ? 'active' : ''}`}
          onClick={() => setFormatType(TYPE_MP3)}
        >
          MP3 (Audio)
        </button>
      </div>

      <button
        type="button"
        className="primary-btn"
        onClick={handleFetchFormats}
        disabled={loadingFormats}
      >
        {loadingFormats ? 'Fetching formats…' : 'Fetch Available Formats'}
      </button>

      <FormatSelector
        formatType={formatType}
        formats={formats}
        selectedFormatId={selectedFormatId}
        onSelectFormat={setSelectedFormatId}
      />

      <button
        type="button"
        className="primary-btn download-btn"
        onClick={handleDownload}
        disabled={downloading}
      >
        {downloading ? 'Downloading…' : 'Download'}
      </button>

      {status && <p className="status-text">{status}</p>}

      <p className="legal-note">
        This UI is for educational purposes and requires your own backend.
        Always respect YouTube&apos;s Terms of Service when downloading content.
      </p>
    </div>
  )
}
