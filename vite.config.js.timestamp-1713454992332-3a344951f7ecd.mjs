// vite.config.js
import { defineConfig } from "file:///Users/basti/Desktop/proyecto%20/proyecto_XT/front-visitante_respando/FrontEnd_G02/node_modules/vite/dist/node/index.js";
import react from "file:///Users/basti/Desktop/proyecto%20/proyecto_XT/front-visitante_respando/FrontEnd_G02/node_modules/@vitejs/plugin-react/dist/index.mjs";
import { VitePWA } from "file:///Users/basti/Desktop/proyecto%20/proyecto_XT/front-visitante_respando/FrontEnd_G02/node_modules/vite-plugin-pwa/dist/index.js";
import dotenv from "file:///Users/basti/Desktop/proyecto%20/proyecto_XT/front-visitante_respando/FrontEnd_G02/node_modules/dotenv/lib/main.js";
dotenv.config();
var vite_config_default = defineConfig({
  plugins: [
    react(),
    VitePWA({
      manifest: {
        name: "Geoparques",
        short_name: "Geoparques",
        start_url: "/",
        display_override: ["fullscreen", "minimal-ui"],
        display: "standalone",
        dir: "ltr",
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
        scope: "/"
      },
      workbox: {
        clientsClaim: true,
        skipWaiting: true
      }
    })
  ],
  server: {
    // https: {
    //   key: fs.readFileSync('/Users/basti/certificado/10.147.18.100-key.pem'),
    //   cert: fs.readFileSync('/Users/basti/certificado/10.147.18.100.pem'),
    // },
    host: process.env.VITE_APP_HOST,
    port: process.env.VITE_APP_PORT
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuanMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvVXNlcnMvYmFzdGkvRGVza3RvcC9wcm95ZWN0byAvcHJveWVjdG9fWFQvZnJvbnQtdmlzaXRhbnRlX3Jlc3BhbmRvL0Zyb250RW5kX0cwMlwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiL1VzZXJzL2Jhc3RpL0Rlc2t0b3AvcHJveWVjdG8gL3Byb3llY3RvX1hUL2Zyb250LXZpc2l0YW50ZV9yZXNwYW5kby9Gcm9udEVuZF9HMDIvdml0ZS5jb25maWcuanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL1VzZXJzL2Jhc3RpL0Rlc2t0b3AvcHJveWVjdG8lMjAvcHJveWVjdG9fWFQvZnJvbnQtdmlzaXRhbnRlX3Jlc3BhbmRvL0Zyb250RW5kX0cwMi92aXRlLmNvbmZpZy5qc1wiO2ltcG9ydCB7IGRlZmluZUNvbmZpZyB9IGZyb20gJ3ZpdGUnXG5pbXBvcnQgZnMgZnJvbSAnZnMnO1xuaW1wb3J0IHJlYWN0IGZyb20gJ0B2aXRlanMvcGx1Z2luLXJlYWN0J1xuaW1wb3J0IHsgVml0ZVBXQSB9IGZyb20gJ3ZpdGUtcGx1Z2luLXB3YSdcbmltcG9ydCBkb3RlbnYgZnJvbSAnZG90ZW52JztcblxuXG5kb3RlbnYuY29uZmlnKCk7XG4vLyBodHRwczovL3ZpdGVqcy5kZXYvY29uZmlnL1xuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKHtcbiAgcGx1Z2luczogW3JlYWN0KCksIFxuICAgIFZpdGVQV0Eoe1xuXG4gICAgIG1hbmlmZXN0IDoge1xuICAgICAgbmFtZTogXCJHZW9wYXJxdWVzXCIsXG4gICAgICBzaG9ydF9uYW1lOiBcIkdlb3BhcnF1ZXNcIixcbiAgICAgIHN0YXJ0X3VybDogXCIvXCIsXG4gICAgICBkaXNwbGF5X292ZXJyaWRlOiBbXCJmdWxsc2NyZWVuXCIsIFwibWluaW1hbC11aVwiXSxcbiAgICAgIGRpc3BsYXk6IFwic3RhbmRhbG9uZVwiLFxuICAgICAgZGlyIDogXCJsdHJcIiwgXG4gICAgICBiYWNrZ3JvdW5kX2NvbG9yOiBcIiNmZmZmZmZcIixcbiAgICAgIHRoZW1lX2NvbG9yOiBcIiMwMDAwMDBcIixcbiAgICAgIGljb25zOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBzcmM6IFwiLi9wdWJsaWMvbG9nby5wbmdcIixcbiAgICAgICAgICBzaXplczogXCIxOTJ4MTkyXCIsXG4gICAgICAgICAgdHlwZTogXCJpbWFnZS9wbmdcIlxuICAgICAgICB9LFxuXG4gICAgICAgIHtcbiAgICAgICAgICAgICAgICAgICAgICBcInNyY1wiOiBcIi4vcHVibGljL2FuZHJvaWQtY2hyb21lLTE5MngxOTIucG5nXCIsXG4gICAgICAgICAgICAgICAgICAgICAgXCJzaXplc1wiOiBcIjE5MngxOTJcIixcbiAgICAgICAgICAgICAgICAgICAgICBcInR5cGVcIjogXCJpbWFnZS9wbmdcIlxuICAgICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgICAgICAgICBcInNyY1wiOiBcIi4vcHViaWMvYW5kcm9pZC1jaHJvbWUtNTEyeDUxMi5wbmdcIixcbiAgICAgICAgICAgICAgICAgICAgICBcInNpemVzXCI6IFwiNTEyeDUxMlwiLFxuICAgICAgICAgICAgICAgICAgICAgIFwidHlwZVwiOiBcImltYWdlL3BuZ1wiXG4gICAgICAgICAgICAgICAgICB9XG4gICAgICBdLFxuICAgICAgb3JpZW50YXRpb246IFwicG9ydHJhaXQtcHJpbWFyeVwiLCBcbiAgICAgIHNjb3BlIDogXCIvXCJcblxuICAgIH0sXG4gICAgd29ya2JveDoge1xuICAgICAgY2xpZW50c0NsYWltOiB0cnVlLFxuICAgICAgc2tpcFdhaXRpbmc6IHRydWVcbiAgICB9LCBcbiAgICB9KVxuICBdLFxuICBzZXJ2ZXIgOntcbiAgICAvLyBodHRwczoge1xuICAgIC8vICAga2V5OiBmcy5yZWFkRmlsZVN5bmMoJy9Vc2Vycy9iYXN0aS9jZXJ0aWZpY2Fkby8xMC4xNDcuMTguMTAwLWtleS5wZW0nKSxcbiAgICAvLyAgIGNlcnQ6IGZzLnJlYWRGaWxlU3luYygnL1VzZXJzL2Jhc3RpL2NlcnRpZmljYWRvLzEwLjE0Ny4xOC4xMDAucGVtJyksXG4gICAgLy8gfSxcbiAgICBob3N0OiBwcm9jZXNzLmVudi5WSVRFX0FQUF9IT1NULFxuICAgIHBvcnQ6IHByb2Nlc3MuZW52LlZJVEVfQVBQX1BPUlQsXG4gIH0sXG59KVxuXG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQW9hLFNBQVMsb0JBQW9CO0FBRWpjLE9BQU8sV0FBVztBQUNsQixTQUFTLGVBQWU7QUFDeEIsT0FBTyxZQUFZO0FBR25CLE9BQU8sT0FBTztBQUVkLElBQU8sc0JBQVEsYUFBYTtBQUFBLEVBQzFCLFNBQVM7QUFBQSxJQUFDLE1BQU07QUFBQSxJQUNkLFFBQVE7QUFBQSxNQUVQLFVBQVc7QUFBQSxRQUNWLE1BQU07QUFBQSxRQUNOLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLGtCQUFrQixDQUFDLGNBQWMsWUFBWTtBQUFBLFFBQzdDLFNBQVM7QUFBQSxRQUNULEtBQU07QUFBQSxRQUNOLGtCQUFrQjtBQUFBLFFBQ2xCLGFBQWE7QUFBQSxRQUNiLE9BQU87QUFBQSxVQUNMO0FBQUEsWUFDRSxLQUFLO0FBQUEsWUFDTCxPQUFPO0FBQUEsWUFDUCxNQUFNO0FBQUEsVUFDUjtBQUFBLFVBRUE7QUFBQSxZQUNjLE9BQU87QUFBQSxZQUNQLFNBQVM7QUFBQSxZQUNULFFBQVE7QUFBQSxVQUNaO0FBQUEsVUFDQTtBQUFBLFlBQ0ksT0FBTztBQUFBLFlBQ1AsU0FBUztBQUFBLFlBQ1QsUUFBUTtBQUFBLFVBQ1o7QUFBQSxRQUNaO0FBQUEsUUFDQSxhQUFhO0FBQUEsUUFDYixPQUFRO0FBQUEsTUFFVjtBQUFBLE1BQ0EsU0FBUztBQUFBLFFBQ1AsY0FBYztBQUFBLFFBQ2QsYUFBYTtBQUFBLE1BQ2Y7QUFBQSxJQUNBLENBQUM7QUFBQSxFQUNIO0FBQUEsRUFDQSxRQUFRO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQUtOLE1BQU0sUUFBUSxJQUFJO0FBQUEsSUFDbEIsTUFBTSxRQUFRLElBQUk7QUFBQSxFQUNwQjtBQUNGLENBQUM7IiwKICAibmFtZXMiOiBbXQp9Cg==
