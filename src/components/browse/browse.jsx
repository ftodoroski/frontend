import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate, useSearchParams, useMatch } from 'react-router-dom';
import '../../../assets/stylesheets/browse.scss';
import { selectWatchlist } from '../../features/entities/watchlist_slice';
import { selectAreProgramsLoading } from '../../features/ui/loading_slice';
import Billboard from './components/billboard';
import MediaRow from './components/media_row';
import BrowseLoader from './components/browse_loader';
import { useEntityFocus } from '../../hooks/useEntityFocus';
import { selectAllPrograms } from '../../features/entities/programs_slice';
import { selectAllGenres } from '../../features/entities/genres_slice';
import { selectCurrentProfile } from '../../features/auth/auth_slice';
import { selectCardAnchor, selectIsMediaOverlayOpen, selectModalType } from '../../features/ui/media_overlay_slice';
import { scrollUpdated, selectScrollY } from '../../features/ui/scroll_slice';
import findProgram from '../../utils/search/find_program';

const MAX_LOADER_WAIT_MS = 2500;
const LOADER_FADE_MS = 300;

const Browse = () => {
    const dispatch = useDispatch();
    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const titleMatch = useMatch('/title/:id');
    const routeTitleId = titleMatch?.params?.id;

    const watchlist = useSelector(selectWatchlist);
    const currentProfile = useSelector(selectCurrentProfile);
    const areProgramsLoading = useSelector(selectAreProgramsLoading);
    const programs = useSelector(selectAllPrograms);
    const genres = useSelector(selectAllGenres);
    const isModalOverlayOpen = useSelector(selectIsMediaOverlayOpen);
    const modalType = useSelector(selectModalType);
    const anchorCard = useSelector(selectCardAnchor);
    const scrollY = useSelector(selectScrollY);

    const { closeDetailsView, loadDetailsOnPageMount } = useEntityFocus();

    const hasInitializedRef = useRef(false);
    const [isHeroReady, setIsHeroReady] = useState(false);
    const [showLoaderOverlay, setShowLoaderOverlay] = useState(true);
    const [isLoaderFadingOut, setIsLoaderFadingOut] = useState(false);

    const hasPrograms = Array.isArray(programs)
        ? programs.length > 0
        : Object.keys(programs || {}).length > 0;
    const hasGenres = Array.isArray(genres)
        ? genres.length > 0
        : Object.keys(genres || {}).length > 0;

    const isDataReady = !areProgramsLoading && hasPrograms && hasGenres;

    // Reset hero preload overlay whenever the active profile changes
    useEffect(() => {
        setIsHeroReady(false);
        setIsLoaderFadingOut(false);
        setShowLoaderOverlay(true);
    }, [currentProfile?.id]);

    // Safety fallback so slow hero images never hold the loader indefinitely
    useEffect(() => {
        if (!isDataReady || isHeroReady) return;

        const fallbackTimer = setTimeout(() => {
            setIsHeroReady(true);
        }, MAX_LOADER_WAIT_MS);

        return () => clearTimeout(fallbackTimer);
    }, [isDataReady, isHeroReady]);

    // Fade out overlay cleanly once both Redux data and hero image are ready
    useEffect(() => {
        if (!isDataReady || !isHeroReady || !showLoaderOverlay) return;

        setIsLoaderFadingOut(true);
        const fadeTimer = setTimeout(() => {
            setShowLoaderOverlay(false);
            setIsLoaderFadingOut(false);
        }, LOADER_FADE_MS);

        return () => clearTimeout(fadeTimer);
    }, [isDataReady, isHeroReady, showLoaderOverlay]);

    const handleHeroReady = useCallback(() => {
        setIsHeroReady(true);
    }, []);

    useEffect(() => {
        const isBrowseRoute = location.pathname === '/browse';
        const jbvId = searchParams.get('jbv');
        const isDetailsOpen = modalType === 'details' && isModalOverlayOpen;

        if (Object.keys(programs).length === 0) return;

        if (routeTitleId && !hasInitializedRef.current) {
            if (!findProgram(Number(routeTitleId), programs)) {
                navigate('/browse', { replace: true });
                return;
            }

            const scrollY = 0;

            hasInitializedRef.current = true;
            loadDetailsOnPageMount(routeTitleId, scrollY);
            return;
        }

        if (isBrowseRoute) {
            if (!location.search.includes('jbv')) {
                hasInitializedRef.current = false;

                if (isDetailsOpen) {
                    closeDetailsView({ scrollY });
                }
                return;
            }

            if (location.search.includes('jbv') && !anchorCard && !isDetailsOpen && !hasInitializedRef.current) {
                const currentScrollY = window.scrollY;

                hasInitializedRef.current = true;
                dispatch(scrollUpdated({ x: 0, y: currentScrollY }));
                loadDetailsOnPageMount(jbvId, currentScrollY);
            }
        }
    }, [
        location.pathname,
        location.search,
        programs,
        routeTitleId,
    ]);

    return (
        <>
            {showLoaderOverlay && <BrowseLoader isFadingOut={isLoaderFadingOut} />}

            <main className='browse'>
                <Billboard onHeroReady={handleHeroReady} />

                {watchlist.length > 0 && (
                    <MediaRow
                        key={`Watchlist-${currentProfile?.id}`}
                        genre={'Watchlist'}
                    />
                )}
                <MediaRow genre={'Action'} />
                <MediaRow genre={'Adventure'} />
                <MediaRow genre={'Supernatural'} />
                <MediaRow genre={'Fantasy'} />
                <MediaRow genre={'Sci-Fi'} />
                <MediaRow genre={'Thriller'} />
                <MediaRow genre={'Mystery'} />
                <MediaRow genre={'Romance'} />
                <MediaRow genre={'Horror'} />
                <MediaRow genre={'Crime'} />
                <MediaRow genre={'Drama'} />
                <MediaRow genre={'Comedy'} />
                <MediaRow genre={'War'} />
                <MediaRow genre={'Historical'} />
                <MediaRow genre={'Family'} />
                <MediaRow genre={'School'} />
            </main>
        </>
    );
};

export default Browse;
