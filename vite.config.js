import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { contentSecurityPolicy } from './scripts/csp.js'

export default defineConfig({
  build: { outDir: 'build' },
  plugins: [react(), contentSecurityPolicy(['https://firestore.googleapis.com'])],
  // The project folder also holds the admin panel and old copies of the site.
  optimizeDeps: { entries: ['index.html'], include: ['firebase/app', 'firebase/firestore/lite'] },
  server: { watch: { ignored: ['**/admin-portal/**', '**/pp/**', '**/replit_temp/**', '**/replit_temp2/**', '**/dist/**'] } },
})
