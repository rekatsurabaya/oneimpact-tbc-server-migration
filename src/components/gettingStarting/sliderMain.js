import Slider from "react-slick";
import React from 'react'
  
const ImageSlider = ({images}) => {
  
  const settings = {
    infinite: true,
    dots: false,
    arrows: false,
    slidesToShow: 1,
    slidesToScroll: 1,
    lazyLoad: true,
    // autoplay: true,
  // autoplaySpeed: 2000,
   
  };
  return (
    <>
      <div className="text-center sliderimageholder">
        <Slider {...settings}>
          {images.map((item) => (
            <div key={item.id}>
              <img className="" src={item.src}  alt={item.alt} />
              <p className="slidertextdesc">
                {item.text}
              </p>
            </div>
          ))}
        </Slider>
      </div>
          </>
  )
}
export default ImageSlider;
