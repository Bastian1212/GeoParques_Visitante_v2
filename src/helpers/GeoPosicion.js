class Geolocalizador {
  obtenerPosicion() {
    return new Promise((resolve, reject) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(resolve, reject);
      } else {
        reject(new Error("Geolocalización no disponible"));
      }
    });
  }

  async obtenerPosicionFormateada() {
    try {
          const posicion = await this.obtenerPosicion();
          return {
              "type": "Point",
              "coordinates": [
                  posicion.coords.latitude,
                  posicion.coords.longitude
              ]
          };
      } catch (error) {
        //   console.log("Error: " + error.message);
          return null;
      }
  }
}

export default new Geolocalizador();