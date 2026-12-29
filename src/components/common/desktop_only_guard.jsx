import React, { useEffect, useState } from 'react';
import animeflixLogo from '../../../assets/images/animeflix-logo.svg';

const MIN_DESKTOP_WIDTH = 768;

const DesktopOnlyGuard = ({ children }) => {
    const [windowWidth, setWindowWidth] = useState(() =>
        typeof window !== 'undefined' ? window.innerWidth : 1440
    );

    useEffect(() => {
        const handleResize = () => {
            setWindowWidth(window.innerWidth);
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    if (windowWidth < MIN_DESKTOP_WIDTH) {
        return (
            <div className="desktop-only-fallback">
                <header className="desktop-only-fallback__header">
                    <img
                        src={animeflixLogo}
                        alt="Animeflix"
                        className="desktop-only-fallback__logo"
                    />
                </header>

                <main className="desktop-only-fallback__card">
                    <span className="desktop-only-fallback__badge">Desktop Web App</span>
                    <p className="desktop-only-fallback__message">
                        Animeflix is built specifically for laptop and desktop browsers.
                        Please expand your browser window or open this link on a computer
                        to explore the catalog.
                    </p>
                    <p className="desktop-only-fallback__hint">
                        Minimum supported width: {MIN_DESKTOP_WIDTH}px (Current: {windowWidth}px)
                    </p>
                </main>
            </div>
        );
    }

    return children;
};

export default DesktopOnlyGuard;
