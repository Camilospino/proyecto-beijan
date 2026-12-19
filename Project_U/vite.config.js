import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
// En desarrollo, /api y /uploads van al servidor (server/, puerto 3001).
// changeOrigin: false deja el Host de la página (localhost:5173): el servidor
// lo compara con el Origin para aceptar cambios.
const servidor = { target: 'http://localhost:3001', changeOrigin: false }

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': servidor,
      '/uploads': servidor,
    },
  },
})
