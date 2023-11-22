import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import dotenv from 'dotenv';


dotenv.config();
// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), 
    VitePWA({
      registerType: 'autoUpdate', 
      
      workbox: {
        clientsClaim: true,
        skipWaiting: true
     }, 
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
          src: "/logo.png",
          sizes: "192x192",
          type: "image/png"
        }
      ],
      orientation: "portrait-primary", 
      scope : "/"
  
  
  
    }
    })
  ],
  server :{
    host: process.env.VITE_APP_HOST,
    port: process.env.VITE_APP_PORT,
  },
})

