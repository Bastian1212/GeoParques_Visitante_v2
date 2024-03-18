import React from 'react';
import { Carousel } from 'react-responsive-carousel';
import 'react-responsive-carousel/lib/styles/carousel.min.css';

const ImageCarousel = ({images}) => {
  return (
    <div className="w-full sm:w-3/4 mx-auto object-cover mt-8 mb-8">
      <Carousel
        className="rounded-xl"
        showArrows={true}
        showStatus={false}
        showThumbs={false}
        autoPlay={true}
        infiniteLoop={true}
      >
        {images.map((imagen, index) => (
          <div key={index} className="w-full h-auto">
            <img className="w-full h-auto object-cover" src={imagen} alt={`Imagen ${index + 1}`} />
          </div>
        ))}
      </Carousel>
    </div>
  );
};

export default ImageCarousel;