import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './helpers/i18n.js'
import '../scss/style.scss'
import { ThemeProvider } from "@material-tailwind/react";




ReactDOM.createRoot(document.getElementById('root')).render(
  // <React.StrictMode>
    <ThemeProvider>
         <App />
    </ThemeProvider>
  
  // {/* </React.StrictMode>, */}
)


if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered: ', registration);
      })
      .catch(registrationError => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}