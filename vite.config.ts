import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
export default defineConfig({
  plugins: [react(), tailwind()],
  resolve: { dedupe: ['react', 'react-dom'] },
  optimizeDeps: { include: ['@dnd-kit/core'] },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'charts',
              test: /node_modules\/(recharts|d3-|victory-vendor|internmap|decimal.js|react-redux|redux|reselect|immer|@reduxjs)/,
            },
            { name: 'react', priority: 10, test: /node_modules\/(react|react-dom|scheduler)\// },
          ],
        },
      },
    },
  },
})
