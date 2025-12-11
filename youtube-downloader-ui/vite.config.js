import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// If deploying to GitHub Pages at https://<user>.github.io/<repo>/,
// set base: '/<repo>/'
// For a generic preview or local dev, '/' is fine.
export default defineConfig({
  plugins: [react()],
  base: '/'
})
