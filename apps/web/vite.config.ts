import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'url'

// https://vite.dev/config/
export default defineConfig({
  // Алиасы
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url))
    }
  },

  build: {
    rolldownOptions: { input: ["index.html", "swagger/index.html"] },
  },
  plugins: [react(), svgr()],
  optimizeDeps: {
    exclude: ["maplibre-gl"],
  },

  server: {
  proxy: {
    "/api": {
      target: "http://127.0.0.1:8080",
      changeOrigin: false,
    },
  },
},
})
