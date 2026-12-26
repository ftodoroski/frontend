import React, { useState } from 'react';
import { useHoverIntent } from '../../hooks/useHoverIntent';

const TitleCard = ({
    program,
    className = '',
    style = {},
    showPlaceholder = false,
}) => {
    const { handleMouseEnter, handleMouseLeave } = useHoverIntent();
    const [isImgLoaded, setIsImgLoaded] = useState(!program.thumbnail);

    const isPlaceholderActive = showPlaceholder && !isImgLoaded;

    return (
        <div
            className={`catalog-grid-item ${isPlaceholderActive ? 'catalog-placeholder-card' : ''} ${className}`.trim()}
            data-program-id={program.id}
            style={style}
            onMouseEnter={(e) => handleMouseEnter(e, program)}
            onMouseLeave={handleMouseLeave}
        >
            <div className="boxart-container">
                {program.thumbnail && (
                    <img
                        src={program.thumbnail}
                        alt={program.title}
                        className="boxart-img"
                        loading="lazy"
                        onLoad={() => setIsImgLoaded(true)}
                        onError={() => setIsImgLoaded(true)}
                        style={
                            showPlaceholder
                                ? {
                                    opacity: isImgLoaded ? 1 : 0,
                                    transition: 'opacity 260ms ease-out',
                                }
                                : undefined
                        }
                    />
                )}
                {(!showPlaceholder || isImgLoaded) && (
                    <div className="fallback-text-container">
                        <p className="fallback-text">{program.title}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TitleCard;
