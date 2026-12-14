import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { selectModalType } from '../features/ui/media_overlay_slice';
import { useDispatch, useSelector } from 'react-redux';
import { useMediaOverlay } from '../features/ui/useMediaOverlay';
import { unlockScreenView } from '../util/dom/screen_lock';
import { scrollReset } from '../features/ui/scroll_slice';


export function usePlayProgram() {
    const navigate = useNavigate();
    const dispatch = useDispatch()

    const { closeOverlay } = useMediaOverlay()

    const modalType = useSelector(selectModalType)

    const playProgram = useCallback((programId, e) => {
        e?.preventDefault?.();
        e?.stopPropagation?.();

        if (!programId) return;

        if (modalType === 'details') {
            closeOverlay();
            unlockScreenView(0);
            dispatch(scrollReset());
            console.log('HALLLOIO');
            
        }

        navigate(`/watch/${programId}`);
    }, [navigate]);

    return { playProgram };
}