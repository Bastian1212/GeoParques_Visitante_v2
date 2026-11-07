FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_BACKEND_URL
ARG VITE_BACKEND_URL3
ARG VITE_MAPBOX_TOKEN
ARG VITE_QR_ALLOWED_HOSTS
RUN npm run build
EXPOSE 5005
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0"]
