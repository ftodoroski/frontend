import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { IoAlertCircleOutline } from 'react-icons/io5';
import {
    clearWatchlistError,
    selectWatchlistError,
} from '../../../features/errors/watchlist_errors_slice';
import '../../../../assets/stylesheets/overlays.scss'

const AUTO_DISMISS_MS = 3500;
const EXIT_ANIMATION_MS = 280;
const DEFAULT_LIMIT_MESSAGE = 'My List is limited to 20 titles. Remove a title to add more.';

const WatchlistLimitNotice = () => {
    const dispatch = useDispatch();
    const watchlistError = useSelector(selectWatchlistError);

    const [isVisible, setIsVisible] = useState(false);
    const [isExiting, setIsExiting] = useState(false);

    const dismissTimerRef = useRef(null);
    const exitTimerRef = useRef(null);
    const remainingTimeRef = useRef(AUTO_DISMISS_MS);
    const startTimeRef = useRef(null);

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
            dispatch(clearWatchlistError());
        }, EXIT_ANIMATION_MS);
    }, [clearTimers, dispatch]);

    const startDismissTimer = useCallback(
        (duration) => {
            clearTimers();
            startTimeRef.current = Date.now();
            dismissTimerRef.current = setTimeout(() => {
                triggerExit();
            }, duration);
        },
        [clearTimers, triggerExit]
    );

    useEffect(() => {
        if (!watchlistError) {
            setIsVisible(false);
            setIsExiting(false);
            clearTimers();
            return;
        }

        remainingTimeRef.current = AUTO_DISMISS_MS;
        setIsExiting(false);

        const rafId = requestAnimationFrame(() => {
            setIsVisible(true);
        });

        startDismissTimer(AUTO_DISMISS_MS);

        return () => {
            cancelAnimationFrame(rafId);
            clearTimers();
        };
    }, [watchlistError, startDismissTimer, clearTimers]);

    const handleMouseEnter = () => {
        if (isExiting || !dismissTimerRef.current) return;

        clearTimeout(dismissTimerRef.current);
        dismissTimerRef.current = null;

        const elapsed = Date.now() - (startTimeRef.current || Date.now());
        remainingTimeRef.current = Math.max(0, remainingTimeRef.current - elapsed);
    };

    const handleMouseLeave = () => {
        if (isExiting || !watchlistError) return;

        startDismissTimer(remainingTimeRef.current);
    };

    if (!watchlistError && !isExiting) return null;

    const stateClass = isExiting
        ? 'is-exiting'
        : isVisible
            ? 'is-visible'
            : '';

    const isLimitMessage = watchlistError === DEFAULT_LIMIT_MESSAGE;

    return (
        <div
            className={`watchlist-limit-notice ${stateClass}`.trim()}
            role="alert"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            <IoAlertCircleOutline className="watchlist-limit-notice__icon" />
            <p className="watchlist-limit-notice__text">
                {isLimitMessage ? (
                    <>
                        <span className="watchlist-limit-notice__text--regular">
                            My List is limited to 20 titles.
                        </span>{' '}
                        <span className="watchlist-limit-notice__text--medium">
                            Remove a title to add more.
                        </span>
                    </>
                ) : (
                    watchlistError
                )}
            </p>
        </div>
    );
};

export default WatchlistLimitNotice;
