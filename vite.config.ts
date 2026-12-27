import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // Texty licencí knihoven zabalených do aplikace (vyžadují je MIT, BSD i Apache).
  build: { license: { fileName: 'licenses.md' } },
});
