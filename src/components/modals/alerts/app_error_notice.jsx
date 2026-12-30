import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { IoAlertCircleOutline } from 'react-icons/io5';
import { clearAppError, selectAppError } from '../../../features/errors/app_errors_slice';
import '../../../../assets/stylesheets/overlays.scss';

const AUTO_DISMISS_MS = 4000;
const EXIT_ANIMATION_MS = 280;

const AppErrorNotice = () => {
    const dispatch = useDispatch();
    const appError = useSelector(selectAppError);

    const [isVisible, setIsVisible] = useState(false);
    const [isExiting, setIsExiting] = useState(false);

    const dismissTimerRef = useRef(null);
    const exitTimerRef = useRef(null);
    const remainingTimeRef = useRef(AUTO_DISMISS_MS);
    const startTimeRef = useRef(null);

    const message = typeof appError === 'string' ? appError : appError?.message;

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
            dispatch(clearAppError());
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
        if (!message) {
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
    }, [appError, message, startDismissTimer, clearTimers]);

    const handleMouseEnter = () => {
        if (isExiting || !dismissTimerRef.current) return;

        clearTimeout(dismissTimerRef.current);
        dismissTimerRef.current = null;

        const elapsed = Date.now() - (startTimeRef.current || Date.now());
        remainingTimeRef.current = Math.max(0, remainingTimeRef.current - elapsed);
    };

    const handleMouseLeave = () => {
        if (isExiting || !message) return;

        startDismissTimer(remainingTimeRef.current);
    };

    if (!message && !isExiting) return null;

    const stateClass = isExiting
        ? 'is-exiting'
        : isVisible
            ? 'is-visible'
            : '';

    return (
        <div
            className={`watchlist-limit-notice ${stateClass}`.trim()}
            role="alert"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            <IoAlertCircleOutline className="watchlist-limit-notice__icon" />
            <p className="watchlist-limit-notice__text">{message}</p>
        </div>
    );
};

export default AppErrorNotice;
