# Etapa de construcción
FROM node:21.5.0 as build
#hol
# Establecer el directorio de trabajo en el contenedor
WORKDIR /FRONTEND_G02

# Copiar los archivos de configuración del proyecto al directorio de trabajo
# Asegúrate de tener un package.json y, si existe, un package-lock.json o yarn.lock en tu directorio de proyecto
# COPY package*.json ./
# Si estás usando Yarn y tienes un yarn.lock, descomenta la siguiente línea y comenta la de npm install
# COPY yarn.lock ./




# Copiar el resto de los archivos del proyecto
COPY . .

# Instalar las dependencias del proyecto
RUN npm install
# Si estás usando Yarn, utiliza `RUN yarn` en lugar de `npm install`



# Generar el service worker con Workbox


# Construir la aplicación para producción
RUN npm run build
# Si estás usando Yarn, utiliza `RUN yarn build` en lugar de `npm run build`

# Etapa de servicio
# FROM nginx:stable-alpine as production



# # # Copiar los archivos estáticos al directorio de Nginx
# COPY --from=build /app/dist /usr/share/nginx/html

# Exponer el puerto 5005
EXPOSE 5005

# Comando para iniciar Nginx y servir la aplicación
# CMD ["nginx", "-g", "daemon off;"]

# Etapa de producción
CMD ["npm", "run" , "preview"]