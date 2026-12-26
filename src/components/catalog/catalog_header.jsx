import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const CatalogHeader = ({
    title,
    showGenreDropdown,
    genres = [],
    activeGenreId,
}) => {
    const navigate = useNavigate();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    return (
        <header className="catalog-header">
            <div className="catalog-header__bar">
                {title && <h1 className="catalog-header__title">{title}</h1>}

                {showGenreDropdown && genres.length > 0 && (
                    <div className="catalog-genre-dropdown" ref={dropdownRef}>
                        <button
                            type="button"
                            className="catalog-genre-dropdown__trigger"
                            onClick={() => setIsDropdownOpen((prev) => !prev)}
                        >
                            <span>Genres</span>
                            <span className="catalog-genre-dropdown__caret" />
                        </button>

                        {isDropdownOpen && (
                            <ul className="catalog-genre-dropdown__menu">
                                {genres.map((genre) => (
                                    <li
                                        key={genre.id}
                                        className={`catalog-genre-dropdown__item ${Number(activeGenreId) === genre.id ? 'is-active' : ''
                                            }`}
                                        onClick={() => {
                                            setIsDropdownOpen(false);
                                            navigate(`/genre/${genre.id}`);
                                        }}
                                    >
                                        {genre.name}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}
            </div>
        </header>
    );
};

export default CatalogHeader;
