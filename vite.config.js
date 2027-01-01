import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { ACCOUNT_API } from './scripts/accountApi.js'
import { contentSecurityPolicy } from './scripts/csp.js'

export default defineConfig({
  define: { __ACCOUNT_API__: JSON.stringify(ACCOUNT_API) },
  build: { outDir: 'build' },
  plugins: [react(), contentSecurityPolicy(['https://firestore.googleapis.com', 'https://identitytoolkit.googleapis.com', 'https://securetoken.googleapis.com', ACCOUNT_API], 'https://www.google.com/maps')],
  // The project folder also holds the admin panel and old copies of the site.
  optimizeDeps: { entries: ['index.html'], include: ['firebase/app', 'firebase/auth', 'firebase/firestore/lite'] },
  server: { watch: { ignored: ['**/admin-portal/**', '**/account-api/**', '**/pp/**', '**/replit_temp/**', '**/replit_temp2/**', '**/dist/**'] } },
})
