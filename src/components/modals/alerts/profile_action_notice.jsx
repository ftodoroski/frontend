import React, { useCallback, useEffect, useRef, useState } from 'react';
import { IoAlertCircleOutline } from 'react-icons/io5';
import '../../../../assets/stylesheets/overlays.scss';

const AUTO_DISMISS_MS = 3500;
const EXIT_ANIMATION_MS = 280;

const ProfileActionNotice = ({ notice, onDismiss }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [isExiting, setIsExiting] = useState(false);

    const dismissTimerRef = useRef(null);
    const exitTimerRef = useRef(null);
    const remainingTimeRef = useRef(AUTO_DISMISS_MS);
    const startTimeRef = useRef(null);

    const message = typeof notice === 'string' ? notice : notice?.message;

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
    }, [notice, message, startDismissTimer, clearTimers]);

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

export default ProfileActionNotice;
