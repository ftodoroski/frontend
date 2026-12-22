import React, { useCallback, useEffect, useRef, useState } from "react";


const WAKE_KEYS = new Set([" ", "ArrowLeft", "ArrowRight"]);

export function useVideoPlayerIdle({
    isPlaying,
    isScrubbing,
    isDisabled = false,
    cursorIdleDelay = 3000,
    pausedIdleDelay = 8000,
}) {
    const [isCursorIdle, setIsCursorIdle] = useState(false);
    const [isPausedIdle, setIsPausedIdle] = useState(false);

    const cursorTimeoutRef = useRef(null);
    const pausedTimeoutRef = useRef(null);

    const isPlayingRef = useRef(isPlaying);
    isPlayingRef.current = isPlaying;

    const isCursorIdleRef = useRef(isCursorIdle);
    isCursorIdleRef.current = isCursorIdle;

    const isPausedIdleRef = useRef(isPausedIdle);
    isPausedIdleRef.current = isPausedIdle;

    const isScrubbingRef = useRef(isScrubbing);
    isScrubbingRef.current = isScrubbing;

    const isDisabledRef = useRef(isDisabled);
    isDisabledRef.current = isDisabled;

    // Track if current pointer click started while idle/overlayed
    const wasIdleOnPointerDownRef = useRef(false);

    const startPausedIdleTimer = useCallback(() => {
        clearTimeout(pausedTimeoutRef.current);
        if (isPlayingRef.current || isDisabledRef.current) return;

        pausedTimeoutRef.current = setTimeout(() => {
            if (!isPlayingRef.current && !isDisabledRef.current) {
                setIsPausedIdle(true);
            }
        }, pausedIdleDelay);
    }, [pausedIdleDelay]);

    const resetIdleTimers = useCallback(() => {
        setIsCursorIdle(false);
        setIsPausedIdle(false);

        clearTimeout(cursorTimeoutRef.current);
        clearTimeout(pausedTimeoutRef.current);

        if (isScrubbingRef.current || isDisabledRef.current) return;

        cursorTimeoutRef.current = setTimeout(() => {
            setIsCursorIdle(true);

            if (!isPlayingRef.current) {
                startPausedIdleTimer();
            }
        }, cursorIdleDelay);
    }, [cursorIdleDelay, startPausedIdleTimer]);

    // React to user scrubbing or disabled state changes
    useEffect(() => {
        resetIdleTimers();
    }, [isScrubbing, isDisabled, resetIdleTimers]);

    // Track cursor movement, pointer clicks, and wake keys
    useEffect(() => {
        if (isDisabled) return;

        const handlePointerMove = () => {
            wasIdleOnPointerDownRef.current = false;
            resetIdleTimers();
        };

        const handlePointerDown = () => {
            wasIdleOnPointerDownRef.current =
                isCursorIdleRef.current || isPausedIdleRef.current;
            resetIdleTimers();
        };

        const handleKeyDown = (e) => {
            const tag = e.target?.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA" || e.target?.isContentEditable) {
                return;
            }

            if (WAKE_KEYS.has(e.key)) {
                resetIdleTimers();
            }
        };

        window.addEventListener("pointermove", handlePointerMove, { passive: true });
        window.addEventListener("pointerdown", handlePointerDown, { passive: true });
        window.addEventListener("keydown", handleKeyDown);
        resetIdleTimers();

        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            window.removeEventListener("pointerdown", handlePointerDown);
            window.removeEventListener("keydown", handleKeyDown);
            clearTimeout(cursorTimeoutRef.current);
            clearTimeout(pausedTimeoutRef.current);
        };
    }, [isDisabled, resetIdleTimers]);

    // React to play/pause toggles
    useEffect(() => {
        if (isDisabled) return;

        if (isPlaying) {
            clearTimeout(pausedTimeoutRef.current);
            setIsPausedIdle(false);
        } else if (document.hidden || isCursorIdleRef.current) {
            startPausedIdleTimer();
        }
    }, [isPlaying, isDisabled, startPausedIdleTimer]);

    // Track tab / app switching
    useEffect(() => {
        if (isDisabled) return;

        const handleVisibilityChange = () => {
            if (document.hidden) {
                if (!isPlayingRef.current) {
                    startPausedIdleTimer();
                }
            } else {
                resetIdleTimers();
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
    }, [isDisabled, resetIdleTimers]);

    // Intercept pointer clicks on the video/stage:
    const handleStageClick = useCallback(
        (onActiveClick) => {
            if (isDisabledRef.current) return;

            if (wasIdleOnPointerDownRef.current) {
                wasIdleOnPointerDownRef.current = false;
                return;
            }

            onActiveClick?.();
        },
        []
    );

    return { isCursorIdle, isPausedIdle, handleStageClick, resetIdleTimers };
}