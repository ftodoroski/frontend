import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllPrograms } from '../../../util/programs_api_util';
import { fetchGenres } from '../../../util/genres_api_util';
import { selectCurrentProfile } from '../../../features/auth/auth_slice';
import { fetchWatchlistPrograms } from '../../../util/watchlist_api_util';
import { selectAllPrograms } from '../../../features/entities/programs_slice';

const AppDataOrchestrator = ({
    onProgramsLoaded,
    includeBrowseMeta = true,
    forceRefetch = false,
}) => {
    const dispatch = useDispatch();
    const programs = useSelector(selectAllPrograms);
    const currentProfile = useSelector(selectCurrentProfile);

    // Keep latest callback in a ref so un-memoized callbacks don't re-trigger fetches
    const onLoadedRef = useRef(onProgramsLoaded);
    onLoadedRef.current = onProgramsLoaded;

    const hasPrograms = Object.keys(programs || {}).length > 0;

    useEffect(() => {
        if (hasPrograms && !forceRefetch) {
            onLoadedRef.current?.(programs);
            return;
        }

        dispatch(fetchAllPrograms())
            .unwrap()
            .then((programsData) => {
                onLoadedRef.current?.(programsData);
            })
            .catch((error) => {
                console.error('Failed to fetch programs:', error);
            });
    }, [dispatch, hasPrograms, forceRefetch]);

    useEffect(() => {
        if (!includeBrowseMeta) return;
        dispatch(fetchGenres());
    }, [dispatch, includeBrowseMeta]);

    useEffect(() => {
        if (!includeBrowseMeta || !currentProfile?.id) return;
        dispatch(fetchWatchlistPrograms(currentProfile.id));
    }, [dispatch, includeBrowseMeta, currentProfile?.id]);

    return null;
};

export default AppDataOrchestrator;