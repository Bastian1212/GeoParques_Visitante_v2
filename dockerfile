# syntax=docker/dockerfile:1
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Las APIs pasan por el Nginx del contenedor para conservar el mismo origen.
ARG VITE_BACKEND_URL=/geo-recursos
ARG VITE_BACKEND_URL3=/geo-visitante
ARG VITE_MAPBOX_TOKEN
ARG VITE_QR_ALLOWED_HOSTS=geoparques.robleaustral.cl
ARG VITE_GEO_RADIO_M=25
ARG VITE_MAPA_SIN_TESELAS=0
# Rutas narradas. La clave publicable es pública por diseño; nunca poner aquí la de servicio.
ARG VITE_SUPABASE_URL=
ARG VITE_SUPABASE_PUBLISHABLE_KEY=
# 1 = si GeoApi no responde, leer su copia en Supabase (tabla espejo_g02).
ARG VITE_ESPEJO_G02=
RUN npm run build

FROM nginx:stable-alpine AS production
RUN apk add --no-cache ca-certificates
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 5005
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:5005/healthz || exit 1
CMD ["nginx", "-g", "daemon off;"]
