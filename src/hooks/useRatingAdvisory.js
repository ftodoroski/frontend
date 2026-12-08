import { useState, useRef, useEffect } from 'react';

const DISPLAY_DURATION_MS = 5000;
const INITIAL_COOLDOWN_MS = 10000;
const COOLDOWN_STEP_MS = 30000;
const MAX_COOLDOWN_MS = 4 * 60 * 1000;
const MAX_CONSECUTIVE_SHOWS = 3;

export function useRatingAdvisory({ isCursorIdle, isPausedIdle }) {
    const [isRatingAdvisoryVisible, setIsRatingAdvisoryVisible] = useState(false);

    const trackerRef = useRef({
        consecutiveCount: 0,
        cooldownDuration: INITIAL_COOLDOWN_MS,
        cooldownUntil: 0,
    });

    useEffect(() => {
        if (!isCursorIdle || isPausedIdle) {
            setIsRatingAdvisoryVisible(false);
            return;
        }

        const now = Date.now();
        const tracker = trackerRef.current;

        if (now < tracker.cooldownUntil) {
            return;
        }

        setIsRatingAdvisoryVisible(true);
        tracker.consecutiveCount += 1;

        if (tracker.consecutiveCount >= MAX_CONSECUTIVE_SHOWS) {
            tracker.cooldownUntil = now + tracker.cooldownDuration;
            tracker.cooldownDuration = Math.min(
                tracker.cooldownDuration + COOLDOWN_STEP_MS,
                MAX_COOLDOWN_MS
            );
            tracker.consecutiveCount = 0;
        }

        const hideTimer = setTimeout(() => {
            setIsRatingAdvisoryVisible(false);
        }, DISPLAY_DURATION_MS);

        return () => clearTimeout(hideTimer);
    }, [isCursorIdle, isPausedIdle]);

    return isRatingAdvisoryVisible;
}