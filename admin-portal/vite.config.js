import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { ACCOUNT_API } from '../scripts/accountApi.js';
import { contentSecurityPolicy } from '../scripts/csp.js';

export default defineConfig({
  define: { __ACCOUNT_API__: JSON.stringify(ACCOUNT_API) },
  plugins: [react(), contentSecurityPolicy(['https://firestore.googleapis.com', 'https://identitytoolkit.googleapis.com', 'https://securetoken.googleapis.com', ACCOUNT_API])],
  server: {
    port: 5174,
    // The texts of the website are read from the folder above.
    fs: { allow: ['..'] }
  }
});
