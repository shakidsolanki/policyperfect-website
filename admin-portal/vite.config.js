import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { contentSecurityPolicy } from '../scripts/csp.js';

export default defineConfig({
  plugins: [react(), contentSecurityPolicy(['https://firestore.googleapis.com', 'https://identitytoolkit.googleapis.com', 'https://securetoken.googleapis.com'])],
  server: {
    port: 5174,
    // The texts of the website are read from the folder above.
    fs: { allow: ['..'] }
  }
});
