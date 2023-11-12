import React from 'react';
import { Carousel } from 'react-responsive-carousel';
import 'react-responsive-carousel/lib/styles/carousel.min.css';

const ImageCarousel = () => {
  return (
    <div className="w-3/4 mx-auto object-cover mt-8 mb-8"> {/* Establece el ancho del carrusel como 75% del contenedor padre */}
      <Carousel
        className="rounded-xl"
        showArrows={true}
        showStatus={false}
        showThumbs={false}
        autoPlay={true}
        infiniteLoop={true}
      
      >
        <div>
          <img src="https://cloudfront-us-east-1.images.arcpublishing.com/palco/SUUJAMM3SJGLRKCYHKATXPNIK4.jpg" alt="Imagen 1" />
        </div>
        <div>
          <img src="https://recorridoblogprod.s3-sa-east-1.amazonaws.com/assets/2015/09/Jard%C3%ADn-Bot%C3%A1nico-Universidad-Austral-Valdivia.jpg" alt="Imagen 2" />
        </div>
        <div>
          {/* <img src="https://www.blog.recorrido.cl/wp-content/uploads/2015/09/Jard%C3%ADn-Bot%C3%A1nico-Valdivia-Uach.jpg" alt="Imagen 3" /> */}
        </div>
      </Carousel>
    </div>
  );
};

export default ImageCarousel;
