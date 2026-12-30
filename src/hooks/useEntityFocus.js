import React from "react";
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMediaOverlay } from "../features/ui/useMediaOverlay";
import { detailsTransitionCompleted, selectMediaOverlay, selectTargetElement } from "../features/ui/media_overlay_slice";
import { useDispatch, useSelector } from "react-redux";
import { scrollReset, scrollUpdated } from "../features/ui/scroll_slice";
import { selectAllPrograms } from "../features/entities/programs_slice";
import { generateSuggestedPrograms } from "../utils/recommendations/recommendation_engine";
import findProgram from "../utils/search/find_program";
import { lockScreenView, unlockScreenView } from "../utils/dom/screen_lock";
import { flushSync } from "react-dom";

export function useEntityFocus() {
    const [searchParams, setSearchParams] = useSearchParams();
    const cardTargetElement = useSelector(selectTargetElement);
    const mediaOverlay = useSelector(selectMediaOverlay);

    const { transitionToDetails, triggerDetailsDirectly, closeOverlay } = useMediaOverlay();

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const programs = useSelector(selectAllPrograms);

    const transitionPreviewToDetails = (programId, currentScrollY, anchorPreview) => {
        const newParams = new URLSearchParams(searchParams);
        newParams.set('jbv', programId);
        setSearchParams(newParams, { replace: false, preventScrollReset: true });

        setTimeout(() => {
            if (!document.startViewTransition) {
                lockScreenView(currentScrollY);
                dispatch(scrollUpdated({ x: 0, y: currentScrollY }));
                transitionToDetails(anchorPreview);
                dispatch(detailsTransitionCompleted());
                return;
            }

            const transition = document.startViewTransition(() => {
                flushSync(() => {
                    lockScreenView(currentScrollY);
                    dispatch(scrollUpdated({ x: 0, y: currentScrollY }));
                    transitionToDetails(anchorPreview);
                });
            });

            transition.finished.then(() => {
                dispatch(detailsTransitionCompleted());
            }).catch((err) => {
                console.log("Transition was skipped or interrupted", err);
                dispatch(detailsTransitionCompleted());
            });
        }, 0);
    };

    const loadDetailsOnPageMount = (programId, scrollY) => {
        const targetProgram = findProgram(Number(programId), programs);
        const suggestedPrograms = generateSuggestedPrograms(targetProgram, programs);

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                if (!document.startViewTransition) {
                    lockScreenView(scrollY);
                    triggerDetailsDirectly({ targetProgram, suggestedPrograms });
                    dispatch(detailsTransitionCompleted());
                    return;
                }

                const transition = document.startViewTransition(() => {
                    flushSync(() => {
                        lockScreenView(scrollY);
                        triggerDetailsDirectly({ targetProgram, suggestedPrograms });
                    });
                });

                transition.finished.finally(() => {
                    dispatch(detailsTransitionCompleted());
                });
            });
        });
    };

    const isTransitioningRef = React.useRef(false);

    const closeDetailsView = ({ targetPath, scrollY = 0, isDeepLink = false } = {}) => {
        if (isTransitioningRef.current) return;
        isTransitioningRef.current = true;

        const finalScrollY = isDeepLink ? 0 : scrollY;

        let resolvedTargetPath = targetPath;
        if (!resolvedTargetPath) {
            if (isDeepLink || window.location.pathname.startsWith('/title/')) {
                resolvedTargetPath = '/browse';
            } else {
                const currentParams = new URLSearchParams(window.location.search);
                currentParams.delete('jbv');
                const remainingSearch = currentParams.toString();
                resolvedTargetPath = `${window.location.pathname}${remainingSearch ? `?${remainingSearch}` : ''}`;
            }
        }

        const performDomClose = () => {
            closeOverlay();
            unlockScreenView(finalScrollY);
            dispatch(scrollReset());
        };

        const syncRouterUrl = () => {
            const currentFullUrl = `${window.location.pathname}${window.location.search}`;
            if (currentFullUrl !== resolvedTargetPath) {
                navigate(resolvedTargetPath, { replace: true });
            }
        };

        if (!document.startViewTransition) {
            performDomClose();
            syncRouterUrl();
            isTransitioningRef.current = false;
            return;
        }

        const activeExitCard =
            (cardTargetElement && document.body.contains(cardTargetElement) && cardTargetElement) ||
            (mediaOverlay?.targetProgram?.id
                ? document.querySelector(`[data-program-id="${mediaOverlay.targetProgram.id}"]`)
                : null);

        const transition = document.startViewTransition(() => {
            if (activeExitCard) {
                activeExitCard.classList.add('view-transition-exit-target');
            }

            flushSync(() => {
                performDomClose();
            });
        });

        transition.finished.finally(() => {
            if (activeExitCard) {
                activeExitCard.classList.remove('view-transition-exit-target');
            }
            syncRouterUrl();
            isTransitioningRef.current = false;
        });
    };

    return {
        transitionPreviewToDetails,
        loadDetailsOnPageMount,
        closeDetailsView,
    };
}
