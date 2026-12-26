export const CATALOG_CONFIG = {
    'tv-shows': {
        title: 'TV Shows',
        loadType: 'batch',
        showGenreDropdown: true,
        programType: 'TvShow',
    },
    movies: {
        title: 'Movies',
        loadType: 'batch',
        showGenreDropdown: true,
        programType: 'Movie',
    },
    genre: {
        title: null, // Resolved dynamically from :genreId
        loadType: 'batch',
        showGenreDropdown: true,
    },
    latest: {
        title: 'New & Popular',
        loadType: 'staggered',
        showGenreDropdown: false,
    },
    watchlist: {
        title: 'My List',
        loadType: 'batch',
        showGenreDropdown: false,
        maxItems: 20,
    },
    search: {
        title: null,
        loadType: 'instant',
        showGenreDropdown: false,
        hasEmptyState: true,
    },
};
