/* eslint-env node */
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // loadEnv respeta la prioridad de Vite (.env.[modo].local > .env.[modo] > .env.local > .env).
  // Antes se usaba dotenv.config(), que copiaba .env a process.env y le ganaba a
  // .env.development.local: así `npm run dev` seguía apuntando a los servidores remotos.
  const env = loadEnv(mode, process.cwd(), '');

  return {
  plugins: [react(),
    VitePWA({

     manifest : {
      name: "Geoparques",
      short_name: "Geoparques",
      start_url: "/",
      display_override: ["fullscreen", "minimal-ui"],
      display: "standalone",
      dir : "ltr", 
      background_color: "#ffffff",
      theme_color: "#000000",
      icons: [
        {
          src: "./public/logo.png",
          sizes: "192x192",
          type: "image/png"
        },

        {
                      "src": "./public/android-chrome-192x192.png",
                      "sizes": "192x192",
                      "type": "image/png"
                  },
                  {
                      "src": "./pubic/android-chrome-512x512.png",
                      "sizes": "512x512",
                      "type": "image/png"
                  }
      ],
      orientation: "portrait-primary", 
      scope : "/"

    },
    workbox: {
      // woff2 se agrega para que las fuentes empaquetadas también funcionen sin conexión.
      globPatterns: ['**/*.{js,css,html,woff2}'],
      clientsClaim: true,
      skipWaiting: true
    }, 
    })
  ],
  server :{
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

