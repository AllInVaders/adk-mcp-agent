import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { execSync } from 'child_process'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://us-central1-aiplatform.googleapis.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
        configure: (proxy, _options) => {
          proxy.on('proxyReq', (proxyReq, _req, _res) => {
            try {
              const token = execSync('gcloud auth print-access-token').toString().trim();
              proxyReq.setHeader('Authorization', `Bearer ${token}`);
            } catch (err) {
              console.error('Failed to get gcloud access token:', err);
            }
          });
        }
      }
    }
  }
})
