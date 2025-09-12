import React, { useRef, useEffect, useCallback, useState } from 'react';
import debounce from '../utils/debounce';
import './Carousel.css';
/**
 * @typedef CarouselProps
 * @property {React.RefObject<HTMLElement>} root
 * @property {React.ReactNode} [navigationControls]
 * @property {React.ReactNode} children
 */

const Carousel = ({ root, navigationControls, children, isFullWidth = false }) => {
    const scrollContainerRef = useRef(null);
    const navControlPreviousRef = useRef(null);
    const navControlNextRef = useRef(null);
    const currentIndexRef = useRef(0);
    const [activeIndex, setActiveIndex] = useState(0);

    const CAROUSEL_CONFIG = {
        INITIAL_CENTER_DISTANCE: 12000,
        SCROLL_DEBOUNCE_DELAY: 100,
        SCROLL_BEHAVIOR: 'smooth'
    };

    const handleScroll = useCallback(debounce(() => {
        if (!scrollContainerRef.current) return;
        const elements = scrollContainerRef.current.querySelectorAll('.carousel-item');
        const scrollContainerRect = scrollContainerRef.current;
        const rect = scrollContainerRect.getBoundingClientRect();

        const middleIndex = Array.from(elements).reduce((acc, element, index) => {
            const elementRect = element.getBoundingClientRect();
            const elementCenter = (elementRect.left + elementRect.right) / 2;
            const containerCenter = (rect.left + rect.right) / 2;
            return Math.abs(elementCenter - containerCenter) < acc.center ? { element, center: Math.abs(elementCenter - containerCenter), index } : acc;
        }, { element: null, center: CAROUSEL_CONFIG.INITIAL_CENTER_DISTANCE, index: 0 });

        if (scrollContainerRect.scrollLeft === 0) {
            setActiveIndex(0);
            return;
        }
        console.log(scrollContainerRect.scrollLeft + scrollContainerRect.clientWidth, scrollContainerRect.scrollWidth, 'scrollContainerRect.scrollLeft + scrollContainerRect.clientWidth, scrollContainerRect.scrollWidth');
        if (scrollContainerRect.scrollLeft + scrollContainerRect.clientWidth >= scrollContainerRect.scrollWidth - 10) {
            setActiveIndex(children.length - 1);
            return;
        }

        setActiveIndex(middleIndex.index);
        currentIndexRef.current = middleIndex.index;
    }, 100), [])

    useEffect(() => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.addEventListener('scroll', handleScroll)
        }
        return () => {
            if (scrollContainerRef.current) {
                scrollContainerRef.current.removeEventListener('scroll', handleScroll)
            }
        }
    }, [handleScroll]);

    const navigateToNextItem = (direction) => {
        const elements = scrollContainerRef.current.querySelectorAll('.carousel-item');
        let targetIndex = direction === 'start' ? Math.max(currentIndexRef.current - 1, 0) : Math.min(currentIndexRef.current + 1, Array.from(elements).length - 1);
        elements[targetIndex].scrollIntoView({ behavior: 'smooth', inline: 'center' });
        setActiveIndex(targetIndex);
    };

    return (
        <div ref={root} className='carousel'>
            <div
                ref={scrollContainerRef}
                className='carousel-scroll-container'
                role="region"
                tabIndex="0"
                aria-label="Carousel"
            >
                <div role="list" className='carousel-items'>
                    {children.map((child, index) => (
                        <div key={index} className={`carousel-item ${index === activeIndex ? 'carousel-item-active' : ''}`} style={{ width: isFullWidth ? '100%' : 'auto' }}>
                            <img src={child.image} className='carousel-item-image' height={child.height} width={child.width} alt={child.alt} />
                        </div>
                    ))}
                </div>
            </div>

            {navigationControls && (
                <div className='carousel-navigation-controls'>
                    <button
                        ref={navControlPreviousRef}
                        data-direction="start"
                        className='carousel-navigation-control-previous'
                        onClick={() => navigateToNextItem('start')}
                        disabled={activeIndex === 0}
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="15 18 9 12 15 6"></polyline>
                        </svg>
                    </button>
                    <button
                        ref={navControlNextRef}
                        data-direction="end"
                        className='carousel-navigation-control-next'
                        onClick={() => navigateToNextItem('end')}
                        disabled={activeIndex === children.length - 1}
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="9 18 15 12 9 6"></polyline>
                        </svg>
                    </button>
                </div>
            )}
        </div>
    );
};

export default Carousel;