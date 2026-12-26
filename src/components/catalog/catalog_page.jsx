import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useParams, useSearchParams } from 'react-router-dom';
import '../../../assets/stylesheets/catalog.scss';

import { CATALOG_CONFIG } from './catalog_config';
import CatalogHeader from './catalog_header';
import CatalogEmptyState from './catalog_empty_state';
import TitleCard from './title_card';
import WatchlistRemovalNotice from '../modals/alerts/watchlist_removal_notice';

import { selectAllPrograms } from '../../features/entities/programs_slice';
import { selectAllGenres } from '../../features/entities/genres_slice';
import { selectWatchlist } from '../../features/entities/watchlist_slice';
import { selectAreProgramsLoading } from '../../features/ui/loading_slice';
import {
    selectCardAnchor,
    selectIsMediaOverlayOpen,
    selectModalType,
} from '../../features/ui/media_overlay_slice';
import { scrollUpdated, selectScrollY } from '../../features/ui/scroll_slice';
import { useEntityFocus } from '../../hooks/useEntityFocus';
import { useProgramSearch } from '../../hooks/search/useProgramSearch';

const STAGGER_STEP_MS = 35;
const MAX_STAGGER_SLOTS = 24;
const PLACEHOLDER_ROW_COUNT = 8;
const INITIAL_BATCH_SIZE = 6;
const BATCH_TIMEOUT_MS = 1200;

const CatalogPage = ({ pageType }) => {
    const dispatch = useDispatch();
    const location = useLocation();
    const { genreId } = useParams();
    const [searchParams] = useSearchParams();

    const config = CATALOG_CONFIG[pageType] || CATALOG_CONFIG['tv-shows'];
    const searchQuery = searchParams.get('q') || '';
    const jbvId = searchParams.get('jbv');

    const programs = useSelector(selectAllPrograms);
    const genres = useSelector(selectAllGenres);
    const watchlist = useSelector(selectWatchlist);
    const areProgramsLoading = useSelector(selectAreProgramsLoading);

    const isModalOverlayOpen = useSelector(selectIsMediaOverlayOpen);
    const modalType = useSelector(selectModalType);
    const anchorCard = useSelector(selectCardAnchor);
    const scrollY = useSelector(selectScrollY);

    const { closeDetailsView, loadDetailsOnPageMount } = useEntityFocus();
    const hasInitializedJbvRef = useRef(false);

    const [removedWatchlistItem, setRemovedWatchlistItem] = useState(null);
    const prevWatchlistRef = useRef(watchlist);

    const [isBatchReady, setIsBatchReady] = useState(false);
    const loadedImageIdsRef = useRef(new Set());

    const programsList = useMemo(
        () => (Array.isArray(programs) ? programs : Object.values(programs || {})),
        [programs]
    );
    const genresList = useMemo(
        () => (Array.isArray(genres) ? genres : Object.values(genres || {})),
        [genres]
    );

    const {
        results: searchedPrograms,
        debouncedQuery,
        isDebouncing,
    } = useProgramSearch({
        query: pageType === 'search' ? searchQuery : '',
        programs: programsList,
        genres: genresList,
        debounceMs: 1000,
    });

    useEffect(() => {
        const prevList = prevWatchlistRef.current;
        prevWatchlistRef.current = watchlist;

        if (pageType !== 'watchlist') return;
        if (!Array.isArray(prevList) || prevList.length <= watchlist.length) return;

        const currentIds = new Set(
            watchlist.map((item) => item.program_id ?? item.id)
        );
        const removedEntry = prevList.find(
            (item) => !currentIds.has(item.program_id ?? item.id)
        );

        if (removedEntry) {
            const lookupId = removedEntry.program_id ?? removedEntry.id;
            const matchedProgram =
                (removedEntry.title ? removedEntry : null) ||
                programsList.find((p) => p.id === lookupId);

            if (matchedProgram?.title) {
                setRemovedWatchlistItem({
                    id: matchedProgram.id,
                    title: matchedProgram.title,
                    timestamp: Date.now(),
                });
            }
        }
    }, [watchlist, pageType, programsList]);

    useEffect(() => {
        if (programsList.length === 0) return;

        const isDetailsOpen = modalType === 'details' && isModalOverlayOpen;

        if (!jbvId) {
            hasInitializedJbvRef.current = false;
            if (isDetailsOpen) {
                const preserveSearch = searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : '';
                closeDetailsView({
                    targetPath: `${location.pathname}${preserveSearch}`,
                    scrollY,
                });
            }
            return;
        }

        if (jbvId && !anchorCard && !isDetailsOpen && !hasInitializedJbvRef.current) {
            const currentScrollY = window.scrollY;
            hasInitializedJbvRef.current = true;
            dispatch(scrollUpdated({ x: 0, y: currentScrollY }));
            loadDetailsOnPageMount(jbvId, currentScrollY);
        }
    }, [
        location.pathname,
        location.search,
        programsList.length,
    ]);

    const activeGenre = useMemo(() => {
        if (pageType !== 'genre' || !genreId) return null;
        return genresList.find((g) => g.id === Number(genreId)) || null;
    }, [pageType, genreId, genresList]);

    const displayedPrograms = useMemo(() => {
        switch (pageType) {
            case 'tv-shows':
                return programsList.filter((p) => p.program_type === 'TvShow');

            case 'movies':
                return programsList.filter((p) => p.program_type === 'Movie');

            case 'genre': {
                const targetGenreId = Number(genreId);
                return programsList.filter(
                    (p) => Array.isArray(p.genres) && p.genres.includes(targetGenreId)
                );
            }

            case 'latest':
                return [...programsList].sort(
                    (a, b) => (b.yr || 0) - (a.yr || 0) || (b.score || 0) - (a.score || 0)
                );

            case 'watchlist': {
                return watchlist
                    .map((item) => {
                        if (item.title && item.thumbnail) return item;
                        const lookupId = item.program_id ?? item.id;
                        return programsList.find((p) => p.id === lookupId);
                    })
                    .filter(Boolean)
                    .slice(0, config.maxItems || 20);
            }

            case 'search':
                return searchedPrograms;

            default:
                return programsList;
        }
    }, [pageType, programsList, genreId, watchlist, searchedPrograms, config.maxItems]);

    // Reset batch readiness when switching catalog routes, genres, or search query
    useEffect(() => {
        if (config.loadType !== 'batch') {
            setIsBatchReady(true);
            return;
        }

        loadedImageIdsRef.current = new Set();
        setIsBatchReady(false);

        const safetyTimer = setTimeout(() => {
            setIsBatchReady(true);
        }, BATCH_TIMEOUT_MS);

        return () => clearTimeout(safetyTimer);
    }, [pageType, genreId, debouncedQuery, config.loadType]);

    const handleCardImageReady = useCallback(
        (programId) => {
            if (config.loadType !== 'batch' || isBatchReady) return;

            loadedImageIdsRef.current.add(programId);
            const targetCount = Math.min(displayedPrograms.length, INITIAL_BATCH_SIZE);

            if (targetCount > 0 && loadedImageIdsRef.current.size >= targetCount) {
                setIsBatchReady(true);
            }
        },
        [config.loadType, isBatchReady, displayedPrograms.length]
    );

    // Randomized sequential reveal delays for staggered routes (/latest)
    const staggerDelays = useMemo(() => {
        if (config.loadType !== 'staggered' || displayedPrograms.length === 0) {
            return [];
        }

        const count = displayedPrograms.length;
        const animatedCount = Math.min(count, MAX_STAGGER_SLOTS);
        const shuffledOrder = Array.from({ length: animatedCount }, (_, i) => i);

        for (let i = shuffledOrder.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffledOrder[i], shuffledOrder[j]] = [shuffledOrder[j], shuffledOrder[i]];
        }

        return Array.from({ length: count }, (_, idx) =>
            idx < animatedCount ? shuffledOrder[idx] * STAGGER_STEP_MS : 0
        );
    }, [config.loadType, displayedPrograms.length]);

    const resolvedTitle = useMemo(() => {
        if (pageType === 'genre') {
            return activeGenre ? activeGenre.name : 'Genre';
        }
        return config.title;
    }, [pageType, activeGenre, config.title]);

    const renderPlaceholderRow = () => (
        <div className="catalog-grid" aria-busy="true">
            {Array.from({ length: PLACEHOLDER_ROW_COUNT }).map((_, idx) => (
                <div
                    key={idx}
                    className="catalog-grid-item catalog-placeholder-tile"
                >
                    <div
                        className="boxart-container"
                        style={{ animationDelay: `${idx * 180}ms` }}
                    />
                </div>
            ))}
        </div>
    );

    const renderGrid = () => {
        // 1. Show pulsing tiles while Redux programs load (never on /search)
        if (pageType !== 'search' && (areProgramsLoading || programsList.length === 0)) {
            return renderPlaceholderRow();
        }

        // 2. Search zero-results state (renders all at once after 1s debounce)
        if (pageType === 'search') {
            if (isDebouncing || !debouncedQuery) {
                return null;
            }
            if (displayedPrograms.length === 0) {
                return <CatalogEmptyState query={debouncedQuery} />;
            }
        }

        const isStaggered = config.loadType === 'staggered';
        const isWaitingForBatch = config.loadType === 'batch' && !isBatchReady;

        return (
            <>
                {isWaitingForBatch && renderPlaceholderRow()}

                <div
                    className={`catalog-grid ${isStaggered ? 'catalog-grid--staggered' : ''}`}
                    data-load-mode={config.loadType}
                    style={
                        isWaitingForBatch
                            ? {
                                position: 'absolute',
                                opacity: 0,
                                pointerEvents: 'none',
                            }
                            : {
                                opacity: 1,
                                transition: 'opacity 180ms ease-out',
                            }
                    }
                >
                    {displayedPrograms.map((program, idx) => (
                        <TitleCard
                            key={program.id}
                            program={program}
                            onImageReady={handleCardImageReady}
                            className={isStaggered ? 'catalog-stagger-card' : ''}
                            style={
                                isStaggered
                                    ? { animationDelay: `${staggerDelays[idx] ?? 0}ms` }
                                    : undefined
                            }
                        />
                    ))}
                </div>
            </>
        );
    };

    return (
        <main className="catalog-page">
            <CatalogHeader
                title={resolvedTitle}
                showGenreDropdown={config.showGenreDropdown}
                genres={genresList}
                activeGenreId={genreId}
            />

            {renderGrid()}

            {pageType === 'watchlist' && (
                <WatchlistRemovalNotice
                    removedItem={removedWatchlistItem}
                    onDismiss={() => setRemovedWatchlistItem(null)}
                />
            )}
        </main>
    );
};

export default CatalogPage;
