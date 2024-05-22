//  Service Worker
// Este evento se dispara cuando el Service Worker está siendo instalado.
self.addEventListener('install', function(event) {
    // Se imprime un mensaje en la consola.
    console.log('[Service Worker] Installing Service Worker ...', event);
    // Se utiliza event.waitUntil para asegurarse de que la instalación no se considere completa hasta que se haya terminado de cachear los archivos.
    event.waitUntil(
      caches.open('static').then(function(cache) {
        // Se añaden al caché los archivos estáticos que se quieren guardar para uso offline.
        cache.addAll(['/', '/index.html', '/mian.jxs', '/site.webmanifest']);
      })
    );
});

// Este evento se dispara cuando el Service Worker ha sido activado.
self.addEventListener('activate', function(event) {
    console.log('[Service Worker] Activating Service Worker ....', event);
    // Aquí se podrían hacer tareas de limpieza, como eliminar cachés antiguas.
});

// Este evento se dispara cada vez que se hace una petición desde nuestra página.
self.addEventListener('fetch', function(event) {
    // Se intercepta la petición.
    event.respondWith(
      // Se busca en caché una respuesta para la petición.
      caches.match(event.request).then(function(response) {
        // Si se encuentra una respuesta en caché, se devuelve.
        if (response) {
          return response;
        } else {
          // Si no se encuentra una respuesta en caché, se realiza la petición a la red.
          return fetch(event.request).then(function(res) {
            // Se abre el caché dinámico.
            return caches.open('dynamic').then(function(cache) {
              // Se guarda la respuesta para futuras consultas.
              cache.put(event.request.url, res.clone());
              // Se devuelve la respuesta.
              return res;
            });
          });
        }
      })
    );
});