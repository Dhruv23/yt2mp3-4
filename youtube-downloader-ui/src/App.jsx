import React from 'react'
import DownloadForm from './components/DownloadForm.jsx'

export default function App() {
  return (
    <div className="app-root">
      <div className="gradient-bg" />

      <main className="app-container">
        <header className="app-header">
          <h1>YouTube → MP3 / MP4</h1>
          <p>
            Paste a link, choose format, and select resolution/bitrate.
            This is a <strong>front-end UI only</strong> — hook it to your own backend.
          </p>
        </header>

        <section className="card">
          <DownloadForm />
        </section>

        <footer className="app-footer">
          <span>Built with React · Designed for GitHub Pages</span>
        </footer>
      </main>
    </div>
  )
}
