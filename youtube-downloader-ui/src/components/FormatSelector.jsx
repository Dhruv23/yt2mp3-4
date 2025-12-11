import React from 'react'

export default function FormatSelector({
  formatType,
  formats,
  selectedFormatId,
  onSelectFormat
}) {
  const hasFormats = formats && formats.length > 0
  const label =
    formatType === 'MP4'
      ? 'Resolution / video format'
      : 'Bitrate / audio format'

  return (
    <div className="format-selector">
      <label className="field-label" htmlFor="format-select">
        {label}
      </label>

      <select
        id="format-select"
        className="select-input"
        value={selectedFormatId}
        onChange={(e) => onSelectFormat(e.target.value)}
        disabled={!hasFormats}
      >
        <option value="">
          {hasFormats
            ? 'Select one of the available formats…'
            : 'No formats loaded yet'}
        </option>
        {formats.map((f) => (
          <option key={f.id} value={f.id}>
            {f.label}
          </option>
        ))}
      </select>
    </div>
  )
}
