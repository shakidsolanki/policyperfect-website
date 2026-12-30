import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { contentSecurityPolicy } from './scripts/csp.js'

// The function that sends the sign-in codes, see the folder account-api.
const ACCOUNT_API = 'https://hax6rmwifhfttpfttwb6bivuim0ifhxy.lambda-url.ap-south-1.on.aws/';

export default defineConfig({
  define: { __ACCOUNT_API__: JSON.stringify(ACCOUNT_API) },
  build: { outDir: 'build' },
  plugins: [react(), contentSecurityPolicy(['https://firestore.googleapis.com', 'https://identitytoolkit.googleapis.com', 'https://securetoken.googleapis.com', ACCOUNT_API], 'https://www.google.com/maps')],
  // The project folder also holds the admin panel and old copies of the site.
  optimizeDeps: { entries: ['index.html'], include: ['firebase/app', 'firebase/auth', 'firebase/firestore/lite'] },
  server: { watch: { ignored: ['**/admin-portal/**', '**/account-api/**', '**/pp/**', '**/replit_temp/**', '**/replit_temp2/**', '**/dist/**'] } },
})
