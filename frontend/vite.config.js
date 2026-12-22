import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';


const back = 'http://localhost:3000';
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': back, '/like': back, '/fleurs': back } },
});
