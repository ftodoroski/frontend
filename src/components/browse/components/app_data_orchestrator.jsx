import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllPrograms } from '../../../utils/programs_api_util';
import { fetchGenres } from '../../../utils/genres_api_util';
import { selectCurrentProfile } from '../../../features/auth/auth_slice';
import { fetchWatchlistPrograms } from '../../../utils/watchlist_api_util';
import { selectAllPrograms } from '../../../features/entities/programs_slice';
import { selectAllGenres } from '../../../features/entities/genres_slice';
import { selectWatchlist } from '../../../features/entities/watchlist_slice';

const AppDataOrchestrator = ({ onProgramsLoaded }) => {
    const dispatch = useDispatch();
    const currentProfile = useSelector(selectCurrentProfile);
    const programs = useSelector(selectAllPrograms);
    const genres = useSelector(selectAllGenres);
    const watchlist = useSelector(selectWatchlist);

    const onLoadedRef = useRef(onProgramsLoaded);
    onLoadedRef.current = onProgramsLoaded;

    const fetchedWatchlistProfileIdRef = useRef(null);

    const hasPrograms = Array.isArray(programs)
        ? programs.length > 0
        : Object.keys(programs || {}).length > 0;
    const hasGenres = Array.isArray(genres)
        ? genres.length > 0
        : Object.keys(genres || {}).length > 0;

    useEffect(() => {
        if (!hasPrograms) {
            dispatch(fetchAllPrograms())
                .unwrap()
                .then((programsData) => {
                    onLoadedRef.current?.(programsData);
                })
                .catch((error) => {
                    console.error('Failed to fetch programs:', error);
                });
        } else {
            onLoadedRef.current?.(programs);
        }

        if (!hasGenres) {
            dispatch(fetchGenres());
        }
    }, [dispatch, hasPrograms, hasGenres]);

    useEffect(() => {
        if (!currentProfile?.id) return;
        if (fetchedWatchlistProfileIdRef.current === currentProfile.id) return;

        fetchedWatchlistProfileIdRef.current = currentProfile.id;

        if (!Array.isArray(watchlist) || watchlist.length === 0) {
            dispatch(fetchWatchlistPrograms(currentProfile.id));
        }
    }, [dispatch, currentProfile?.id]);

    return null;
};

export default AppDataOrchestrator;
