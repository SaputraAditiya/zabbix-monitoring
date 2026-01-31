import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    strictPort:true,
    proxy: {
    '/api': {
      target: 'http://attendance_backend:3000',
      rewrite: (path) => path.replace(/^\/api/, '') // hapus /api
    }}
  },
})
