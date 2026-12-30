import React, { useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { selectModalType } from '../features/ui/media_overlay_slice';
import { useDispatch, useSelector } from 'react-redux';
import { useMediaOverlay } from '../features/ui/useMediaOverlay';
import { unlockScreenView } from '../utils/dom/screen_lock';
import { scrollReset } from '../features/ui/scroll_slice';
import '../../assets/stylesheets/watch_launch_transition.scss';

const LAUNCH_DELAY_MS = 750;

export function usePlayProgram() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const isLaunchingRef = useRef(false);

    const { closeOverlay } = useMediaOverlay();
    const modalType = useSelector(selectModalType);

    const playProgram = useCallback((programId, e) => {
        e?.preventDefault?.();
        e?.stopPropagation?.();

        if (!programId || isLaunchingRef.current) return;
        isLaunchingRef.current = true;

        const html = document.documentElement;
        const appRoot = document.getElementById('root');
        const layoutGroup = document.querySelector('.app-layout-group');
        const overlayContainer = document.querySelector('.media-overlay-container');

        if (appRoot && layoutGroup) {
            const viewportCenterY = Math.round(window.scrollY + (window.innerHeight / 2));
            const origin = `50% ${viewportCenterY}px`;

            layoutGroup.style.transformOrigin = origin;
            if (overlayContainer) {
                overlayContainer.style.transformOrigin = origin;
            }

            html.classList.add('watch-transition-active');
            appRoot.classList.add('watch-transition-stage');

            requestAnimationFrame(() => {
                layoutGroup.classList.add('watch-transition-zoom');
                overlayContainer?.classList.add('watch-transition-zoom');
            });
        }

        setTimeout(() => {
            const wasDetailsModal = modalType === 'details';

            navigate(`/watch/${programId}`);

            requestAnimationFrame(() => {
                if (modalType) {
                    closeOverlay();
                }

                if (wasDetailsModal) {
                    unlockScreenView(0);
                    dispatch(scrollReset());
                }

                html.classList.remove('watch-transition-active');
                appRoot?.classList.remove('watch-transition-stage');

                if (layoutGroup) {
                    layoutGroup.classList.remove('watch-transition-zoom');
                    layoutGroup.style.removeProperty('transform-origin');
                }

                if (overlayContainer) {
                    overlayContainer.classList.remove('watch-transition-zoom');
                    overlayContainer.style.removeProperty('transform-origin');
                }

                isLaunchingRef.current = false;
            });
        }, LAUNCH_DELAY_MS);
    }, [navigate, modalType, closeOverlay, dispatch]);

    return { playProgram };
}
