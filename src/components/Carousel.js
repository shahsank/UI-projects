import React, { useRef, useEffect } from 'react';

/**
 * @typedef CarouselProps
 * @property {React.RefObject<HTMLElement>} root
 * @property {React.ReactNode} [navigationControls]
 * @property {React.ReactNode} children
 */

const Carousel = ({ root, navigationControls, children }) => {
    const scrollContainerRef = useRef(null);
    const navControlPreviousRef = useRef(null);
    const navControlNextRef = useRef(null);

    useEffect(() => {
        const scrollContainer = scrollContainerRef.current;
        if (!scrollContainer) return;

        // Get scroll snap targets (carousel items)
        const scrollSnapTargets = Array.from(
            scrollContainer.querySelectorAll('[role="list"] > *')
        );

        // Set up navigation controls if provided
        if (navigationControls) {
            const handleNavigation = (e) => {
                const button = e.target;
                const direction = button.dataset.direction;
                navigateToNextItem(direction);
            };

            if (navControlPreviousRef.current) {
                navControlPreviousRef.current.addEventListener('click', handleNavigation);
            }
            if (navControlNextRef.current) {
                navControlNextRef.current.addEventListener('click', handleNavigation);
            }
        }

        // Cleanup
        return () => {
            if (navControlPreviousRef.current) {
                navControlPreviousRef.current.removeEventListener('click', handleNavigation);
            }
            if (navControlNextRef.current) {
                navControlNextRef.current.removeEventListener('click', handleNavigation);
            }
        };
    }, [navigationControls]);

    const navigateToNextItem = (direction) => {
        // Implementation to be filled later
        console.log('Navigate to:', direction);
    };

    return (
        <div ref={root} className='carousel'>
            <div
                ref={scrollContainerRef}
                className='carousel-scroll-container'
                role="region"
                tabIndex="0"
                style={{ overflowX: 'auto', scrollSnapType: 'x mandatory' }}
                aria-label="Carousel"
            >
                <div role="list" style={{ display: 'flex' }} className='carousel-items'>
                    {children.map((child, index) => (
                        <div key={index} className='carousel-item'>
                            <img src={child.image} height={child.height} width={child.width} alt={child.alt} />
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
                    >
                        Previous
                    </button>
                    <button
                        ref={navControlNextRef}
                        data-direction="end"
                        className='carousel-navigation-control-next'
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default Carousel;