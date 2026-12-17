import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The backend URL and publishable key are safe in browser code; Amplify sets
// them for the build and `local run` sets them for the dev server.
export default defineConfig({
  plugins: [react()],
  define: {
    'import.meta.env.AMPLIFY_BACKEND_URL': JSON.stringify(process.env.AMPLIFY_BACKEND_URL ?? ''),
    'import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY': JSON.stringify(process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? ''),
  },
})
