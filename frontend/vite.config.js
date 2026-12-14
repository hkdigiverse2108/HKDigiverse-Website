import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const port = Number(env.VITE_PORT || process.env.VITE_PORT || 4173);

  return {
    plugins: [react()],
    server: {
      port,
      host: true,
      strictPort: true,
    },
    preview: {
      port,
      host: true,
      strictPort: true,
    },
  };
});
