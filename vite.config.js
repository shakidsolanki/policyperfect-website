import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // The project folder also holds the admin panel and old copies of the site.
  optimizeDeps: { entries: ['index.html'], include: ['firebase/app', 'firebase/firestore/lite'] },
  server: { watch: { ignored: ['**/admin-portal/**', '**/pp/**', '**/replit_temp/**', '**/replit_temp2/**', '**/dist/**'] } },
})
