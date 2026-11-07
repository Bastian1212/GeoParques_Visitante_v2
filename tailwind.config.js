/* eslint-env node */
/** @type {import('tailwindcss').Config} */
export default {
  // `.js` se agrega porque los componentes nuevos (src/components/ui, Iconos) también viven en
  // archivos .js; sin él Tailwind no genera las clases que aparezcan solo ahí.
  content: ["index.html","./src/**/*.{js,jsx}", "path-to-your-node_modules/@material-tailwind/react/components/**/*.{js,ts,jsx,tsx}",
  "path-to-your-node_modules/@material-tailwind/react/theme/components/**/*.{js,ts,jsx,tsx}" , 'node_modules/flowbite-react/**/*.{js,jsx,ts,tsx}'],

  theme: {
    extend: {
      colors: {
        bosque: { 900: '#163A2A', 700: '#245C42', 500: '#3C7D5C' },
        musgo: '#E6F0E7',
        liquen: '#F4F6F2',
        tinta: { DEFAULT: '#17221C', suave: '#4B5B52' },
        borde: '#D7E0D8',
        copihue: { DEFAULT: '#9C1F35', suave: '#FBEAED' },
        hito: { arbol: '#245C42', info: '#1F6FA8', totem: '#A8640A', mirador: '#7B4BA8' },
        ubicacion: '#1A73E8',
        ambar: { suave: '#F6EBDD', texto: '#6E4206' },
      },
      fontFamily: {
        // Nombres exactos de los @font-face de @fontsource-variable/bricolage-grotesque y
        // @fontsource/atkinson-hyperlegible (importados en src/main.jsx).
        display: ['"Bricolage Grotesque Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Atkinson Hyperlegible"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        vidrio: '0 12px 32px rgba(8,18,13,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
        flotante: '0 10px 30px rgba(22,58,42,0.16)',
        suave: '0 4px 20px rgba(22,58,42,0.14)',
      },
      keyframes: {
        'hoja-subir': {
          from: { transform: 'translateY(100%)' },
          to: { transform: 'translateY(0)' },
        },
        'velo-aparecer': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
      animation: {
        // Se usan siempre con el prefijo `motion-safe:` para respetar prefers-reduced-motion.
        'hoja-subir': 'hoja-subir 280ms cubic-bezier(0.32, 0.72, 0, 1)',
        'velo-aparecer': 'velo-aparecer 200ms ease-out',
      },
    },
  },

  plugins: [require('flowbite/plugin'), require("daisyui")],
  daisyui: {
    themes: ["light"],
  },
}
