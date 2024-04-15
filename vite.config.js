import { defineConfig } from 'vite'
import fs from 'fs';
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import dotenv from 'dotenv';


dotenv.config();
// https://vitejs.dev/config/
export default defineConfig({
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
      clientsClaim: true,
      skipWaiting: true
    }, 
    })
  ],
  server :{
    // https: {
    //   key: fs.readFileSync('/Users/basti/certificado/10.147.18.100-key.pem'),
    //   cert: fs.readFileSync('/Users/basti/certificado/10.147.18.100.pem'),
    // },
    host: process.env.VITE_APP_HOST,
    port: process.env.VITE_APP_PORT,
  },
})

