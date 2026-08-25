import { defineConfig } from 'vite';

// POC uniquement : le navigateur ne peut pas appeler directement le resolver à
// cause de CORS. Le proxy reste strictement local au serveur de développement.
export default defineConfig({
  server: {
    proxy: {
      '/equipment-resolver': {
        target: 'https://skin.souff.fr',
        changeOrigin: true,
        headers: {
          origin: 'https://skin.souff.fr',
          referer: 'https://skin.souff.fr/',
        },
        rewrite: (path) => path.replace(/^\/equipment-resolver/, '/info/look'),
      },
    },
  },
});
