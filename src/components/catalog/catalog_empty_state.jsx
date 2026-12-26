// src/components/catalog/catalog_empty_state.jsx
import React from 'react';

const CatalogEmptyState = ({ query }) => {
    return (
        <div className='catalog-empty-state-container'>
            <div className="catalog-empty-state">
                <p>
                    Your search for {query ? `"${query}"` : 'titles'} did not have any matches.
                </p>
                <p>Suggestions:</p>
                <ul>
                    <li>Try different keywords</li>
                    <li>Looking for a movie or TV show?</li>
                    <li>Try using a title, genre, or director</li>
                    <li>Try a genre, like action, sci-fi, fantasy, or drama</li>
                </ul>
            </div>
        </div>
    );
};

export default CatalogEmptyState;
