import React, { useRef } from 'react';
import Carousel from './Carousel';

const CarouselContainer = () => {
    const root = useRef(null);
    const navigationControls = true;
    const children = [
        { image: '/images/1.jpeg', height: 300, width: 150, alt: 'Image 1' },
        { image: '/images/2.jpeg', height: 300, width: 150, alt: 'Image 2' },
        { image: '/images/3.jpeg', height: 300, width: 150, alt: 'Image 3' },
        { image: '/images/4.jpeg', height: 300, width: 150, alt: 'Image 4' },
        { image: '/images/5.jpeg', height: 300, width: 150, alt: 'Image 5' },
    ];
    return (
        <div className='carousel-container' style={{ position: 'relative' }}>

            <Carousel root={root} navigationControls={navigationControls} children={children} isFullWidth={false} />
        </div>
    );
};

export default CarouselContainer;