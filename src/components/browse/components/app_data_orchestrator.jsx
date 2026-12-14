import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllPrograms } from '../../../util/programs_api_util';
import { fetchGenres } from '../../../util/genres_api_util';
import { selectCurrentProfile } from '../../../features/auth/auth_slice';
import { fetchWatchlistPrograms } from '../../../util/watchlist_api_util';


const AppDataOrchestrator = ({ onProgramsLoaded }) => {
    const dispatch = useDispatch();
    const currentProfile = useSelector(selectCurrentProfile);

    const onLoadedRef = useRef(onProgramsLoaded);
    onLoadedRef.current = onProgramsLoaded;

    useEffect(() => {
        dispatch(fetchAllPrograms())
            .unwrap()
            .then((programsData) => {
                onLoadedRef.current?.(programsData);
            })
            .catch((error) => {
                console.error('Failed to fetch programs:', error);
            });

        dispatch(fetchGenres());
    }, [dispatch]);

    useEffect(() => {
        if (currentProfile?.id) {
            dispatch(fetchWatchlistPrograms(currentProfile.id));
        }
    }, [dispatch, currentProfile?.id]);

    return null;
};

export default AppDataOrchestrator;