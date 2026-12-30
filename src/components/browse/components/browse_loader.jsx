import React from 'react';
import '../../../../assets/stylesheets/red_spinner.scss';
import '../../../../assets/stylesheets/browse_loader.scss';
import redSpinner from '../../../../assets/images/loaders/red_spinner.svg';

const BrowseLoader = ({ isFadingOut = false }) => {
    return (
        <div
            className={`browse-loader-container ${isFadingOut ? 'is-fading-out' : ''}`.trim()}
            role='status'
            aria-label='Loading content'
        >
            <img src={redSpinner} alt='' className='red-spinner' />
        </div>
    );
};

export default BrowseLoader;
