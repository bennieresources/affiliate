import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import { defineConfig } from 'vite';
import { programsRegistry } from './src/config/programsConfig';

// A tiny plugin just to copy index.html to the required prerender paths for SPA routing fallback.
// Since full headless puppeteer SSG is not feasible in this container environment without setup,
// we provide the routes as physical files to ensure they can be served directly by standard CDNs.
function simplePrerenderFallback() {
  return {
    name: 'simple-prerender-fallback',
    closeBundle() {
      const routes = [
        '/tools', '/programs', '/print-on-demand', '/ecommerce', '/creator-tools', '/website-tools', 
        '/about', '/contact', '/affiliate-disclosure', '/privacy', '/terms', '/cookie-policy',
        ...Object.keys(programsRegistry).map(slug => `/${slug}`)
      ];
      const dist = path.resolve(__dirname, 'dist');
      const indexPath = path.join(dist, 'index.html');
      
      if (!fs.existsSync(indexPath)) return;
      const indexHtml = fs.readFileSync(indexPath, 'utf-8');
      
      routes.forEach(route => {
        const dir = path.join(dist, route.substring(1));
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        
        let modifiedHtml = indexHtml;
        const slug = route.substring(1);
        
        if (programsRegistry[slug]) {
          const program = programsRegistry[slug];
          const title = `${program.name} - ${program.category} | Bennie Tay Resources`;
          const description = program.description.replace(/"/g, '&quot;');
          
          modifiedHtml = modifiedHtml.replace(
            /<title>.*?<\/title>/,
            `<title>${title}</title>`
          );
          modifiedHtml = modifiedHtml.replace(
            /<meta name="description" content=".*?"\s*\/>/,
            `<meta name="description" content="${description}" />`
          );
          modifiedHtml = modifiedHtml.replace(
            /<meta property="og:title" content=".*?"\s*\/>/,
            `<meta property="og:title" content="${title}" />`
          );
          modifiedHtml = modifiedHtml.replace(
            /<meta property="og:description" content=".*?"\s*\/>/,
            `<meta property="og:description" content="${description}" />`
          );
          modifiedHtml = modifiedHtml.replace(
            /<meta property="og:type" content=".*?"\s*\/>/,
            `<meta property="og:type" content="website" />\n    <meta property="og:url" content="https://resources.bennietay.com/${slug}" />\n    <meta property="og:image" content="https://resources.bennietay.com/og-image-${slug}.png" />`
          );
                  } else if (route === '/tools') {
          modifiedHtml = modifiedHtml.replace(
            /<title>.*?<\/title>/,
            `<title>Recommended Tools | Bennie Tay Resources</title>`
          );
        }
        
        fs.writeFileSync(path.join(dir, 'index.html'), modifiedHtml);
      });
      console.log(`Generated SPA fallbacks for ${routes.length} routes.`);
    }
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), simplePrerenderFallback()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            // Keep large shared libraries outside the public entry bundle.
            if (id.includes('/node_modules/react/') || id.includes('/node_modules/react-dom/') || id.includes('/node_modules/scheduler/')) return 'react-vendor';
            if (id.includes('/node_modules/gsap/')) return 'animation';
            if (id.includes('/src/views/AdminView')) return 'admin';
            if (id.includes('/node_modules/firebase')) return 'firebase';
            if (id.includes('/node_modules/recharts')) return 'charts';
            if (id.includes('/node_modules/motion')) return 'motion';
          },
        },
      },
    },
  };
});
