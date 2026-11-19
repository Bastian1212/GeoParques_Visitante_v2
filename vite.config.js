/* eslint-env node */
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { configurarProxyOficial } from './dev/proxyOficial.ts'

// https://vitejs.dev/config/
export default defineConfig(({ command, mode, isPreview }) => {
  // loadEnv respeta la prioridad de Vite (.env.[modo].local > .env.[modo] > .env.local > .env).
  // Antes se usaba dotenv.config(), que copiaba .env a process.env y le ganaba a
  // .env.development.local: así `npm run dev` seguía apuntando a los servidores remotos.
  const env = loadEnv(mode, process.cwd(), '');
  const conexion = configurarProxyOficial(env, command === 'serve' && !isPreview && mode === 'production');

  return {
  define: conexion.define,
  plugins: [react(), tailwindcss(),
    VitePWA({

     manifest : {
      name: "Geoparques",
      short_name: "Geoparques",
      start_url: "/",
      display_override: ["fullscreen", "minimal-ui"],
      display: "standalone",
      dir : "ltr", 
      background_color: "#ffffff",
      theme_color: "#163A2A",
      icons: [
        {
          src: "/logo.png",
          sizes: "192x192",
          type: "image/png"
        },

        {
                      "src": "/android-chrome-192x192.png",
                      "sizes": "192x192",
                      "type": "image/png"
                  },
                  {
                      "src": "/android-chrome-512x512.png",
                      "sizes": "512x512",
                      "type": "image/png"
                  }
      ],
      orientation: "portrait-primary", 
      scope : "/"

    },
    workbox: {
      // woff2 y wasm se agregan para que las fuentes y el decodificador del escáner QR
      // también funcionen sin conexión; la silueta del logo es la del pie de Inicio.
      globPatterns: ['**/*.{js,css,html,woff2,wasm}', 'assets/jardin*.jpg', 'splash_screens/icon.png', 'safari-pinned-tab.svg'],
      clientsClaim: true,
      skipWaiting: true
    }, 
    })
  ],
  server :{
    proxy: conexion.proxy,
    // Para HTTPS local, importar `fs` y descomentar:
    // https: {
    //   key: fs.readFileSync('/Users/basti/certificado/10.147.18.100-key.pem'),
    //   cert: fs.readFileSync('/Users/basti/certificado/10.147.18.100.pem'),
    // },
    host: env.VITE_APP_HOST,
    port: Number(env.VITE_APP_PORT) || undefined,
  },
  };
})

