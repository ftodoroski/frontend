import React, { useCallback, useEffect, useRef, useState } from 'react';

const INITIAL_DISMISS_MS = 3500;
const POST_HOVER_DISMISS_MS = 1000;
const EXIT_ANIMATION_MS = 280;

const WatchlistRemovalNotice = ({ removedItem, onDismiss }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [isExiting, setIsExiting] = useState(false);

    const dismissTimerRef = useRef(null);
    const exitTimerRef = useRef(null);

    const clearTimers = useCallback(() => {
        if (dismissTimerRef.current) {
            clearTimeout(dismissTimerRef.current);
            dismissTimerRef.current = null;
        }
        if (exitTimerRef.current) {
            clearTimeout(exitTimerRef.current);
            exitTimerRef.current = null;
        }
    }, []);

    const triggerExit = useCallback(() => {
        clearTimers();
        setIsVisible(false);
        setIsExiting(true);

        exitTimerRef.current = setTimeout(() => {
            setIsExiting(false);
            onDismiss?.();
        }, EXIT_ANIMATION_MS);
    }, [clearTimers, onDismiss]);

    const startDismissTimer = useCallback(
        (duration) => {
            clearTimers();
            dismissTimerRef.current = setTimeout(() => {
                triggerExit();
            }, duration);
        },
        [clearTimers, triggerExit]
    );

    useEffect(() => {
        if (!removedItem) {
            setIsVisible(false);
            setIsExiting(false);
            clearTimers();
            return;
        }

        setIsExiting(false);
        const rafId = requestAnimationFrame(() => {
            setIsVisible(true);
        });

        startDismissTimer(INITIAL_DISMISS_MS);

        return () => {
            cancelAnimationFrame(rafId);
            clearTimers();
        };
    }, [removedItem, startDismissTimer, clearTimers]);

    const handleMouseEnter = () => {
        if (isExiting) return;
        clearTimers();
    };

    const handleMouseLeave = () => {
        if (isExiting || !removedItem) return;
        startDismissTimer(POST_HOVER_DISMISS_MS);
    };

    if (!removedItem && !isExiting) return null;

    const stateClass = isExiting
        ? 'is-exiting'
        : isVisible
            ? 'is-visible'
            : '';

    return (
        <div
            className={`watchlist-removal-notice ${stateClass}`.trim()}
            role="status"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            <p className="watchlist-removal-notice__text">
                <span className="watchlist-removal-notice__title">
                    {removedItem?.title}
                </span>{' '}
                <span className="watchlist-removal-notice__body">
                    has been removed from My List.
                </span>
            </p>
        </div>
    );
};

export default WatchlistRemovalNotice;

