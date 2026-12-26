import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    optimizeDeps: {
      entries: ['index.html', 'src/main.tsx'],
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {
        ignored: ['**/dist/**', '**/dist_files/**', '**/docs/**'],
      },
    },
    build: {
      target: 'esnext',
      cssMinify: true,
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('lucide-react')) {
                return 'vendor-icons';
              }
              if (id.includes('react') || id.includes('react-dom')) {
                return 'vendor-react';
              }
              if (id.includes('motion')) {
                return 'vendor-motion';
              }
            }
            if (id.includes('src/utils/toolSeoContent')) {
              return 'seo-content';
            }
            if (id.includes('src/data/')) {
              if (id.includes('qaData')) return 'data-qa';
              if (id.includes('codesData')) return 'data-codes';
              if (id.includes('extraToolsDataPart3')) return 'data-extra-tools-3';
              if (id.includes('extraToolsDataPart2')) return 'data-extra-tools-2';
              if (id.includes('extraToolsData')) return 'data-extra-tools-1';
              if (id.includes('osrs')) return 'data-osrs';
              if (id.includes('lol') || id.includes('dota2') || id.includes('eafc') || id.includes('rocketLeague') || id.includes('brawlStars')) return 'data-moba-sports';
              if (id.includes('cs2') || id.includes('valorant') || id.includes('cod') || id.includes('apex') || id.includes('pubg') || id.includes('freeFire')) return 'data-shooters';
              if (id.includes('minecraft') || id.includes('roblox') || id.includes('fortnite') || id.includes('pokemon') || id.includes('palworld') || id.includes('ps99')) return 'data-sandbox-rpg';
              if (id.includes('genshin') || id.includes('hsr') || id.includes('zzz') || id.includes('wuwa') || id.includes('tfd') || id.includes('onceHuman') || id.includes('bg3') || id.includes('starfield') || id.includes('enshrouded') || id.includes('nightingale') || id.includes('lethalCompany')) return 'data-rpg-gacha';
              if (id.includes('coinMaster') || id.includes('monopolyGo') || id.includes('crk') || id.includes('growAGarden')) return 'data-casual';
              if (id.includes('pcAndDevice') || id.includes('mouseLab') || id.includes('keyboard')) return 'data-device-tools';
              if (id.includes('gamesAndTools') || id.includes('ToolsData') || id.includes('toolsData') || id.includes('Data')) return 'data-core-tools';
            }
          }
        }
      }
    },
  };
});
