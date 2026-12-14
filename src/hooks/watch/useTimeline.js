import { useState, useRef, useEffect, useCallback } from 'react';

export function useTimeline({ videoRef, triggerBezel }) {
    const trackerRef = useRef(null);
    const wasPlayingBeforeScrubRef = useRef(false);

    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isScrubbing, setIsScrubbing] = useState(false);
    const [hoverDistance, setHoverDistance] = useState(null);

    const timeRemaining = Math.max(0, duration - currentTime);
    const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
    const hoverTime = hoverDistance !== null ? (hoverDistance / 100) * duration : null;

    const seekToClientX = useCallback((clientX) => {
        const video = videoRef.current;
        const tracker = trackerRef.current;
        if (!video || !tracker || !duration) return;

        const rect = tracker.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        const newTime = ratio * duration;

        video.currentTime = newTime;
        setCurrentTime(newTime);
    }, [duration, videoRef]);

    const skipBy = useCallback((seconds) => {
        const video = videoRef.current;
        if (!video || !Number.isFinite(video.duration)) return;

        const targetTime = Math.min(video.duration, Math.max(0, video.currentTime + seconds));
        video.currentTime = targetTime;
        setCurrentTime(targetTime);

        triggerBezel(seconds < 0 ? 'back_10' : 'forward_10', seconds < 0 ? 'left' : 'right');
    }, [videoRef, triggerBezel]);

    const handleMouseDown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();

        const video = videoRef.current;
        if (!video || !duration) return;

        wasPlayingBeforeScrubRef.current = !video.paused;
        if (!video.paused) video.pause();

        setIsScrubbing(true);
        seekToClientX(e.clientX);
    };

    const handleMouseMove = (e) => {
        const tracker = trackerRef.current;
        if (!tracker || !duration) return;

        const rect = tracker.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        setHoverDistance(ratio * 100);
    };

    const handleMouseLeave = () => setHoverDistance(null);

    useEffect(() => {
        if (!isScrubbing) return;

        const onWindowMove = (e) => seekToClientX(e.clientX);
        const onWindowUp = () => {
            setIsScrubbing(false);
            const video = videoRef.current;
            if (video && wasPlayingBeforeScrubRef.current) {
                video.play().catch(() => { });
            }
        };

        window.addEventListener('mousemove', onWindowMove);
        window.addEventListener('mouseup', onWindowUp);
        return () => {
            window.removeEventListener('mousemove', onWindowMove);
            window.removeEventListener('mouseup', onWindowUp);
        };
    }, [isScrubbing, seekToClientX, videoRef]);

    const handleLoadedMetadata = () => {
        if (videoRef.current) setDuration(videoRef.current.duration || 0);
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) setCurrentTime(videoRef.current.currentTime || 0);
    };

    return {
        isScrubbing,
        skipBy,
        videoEvents: { handleLoadedMetadata, handleTimeUpdate },
        props: {
            trackerRef,
            hoverTime,
            timeRemaining,
            progressPercent,
            hoverDistance,
            onMouseDown: handleMouseDown,
            onMouseMove: handleMouseMove,
            onMouseLeave: handleMouseLeave,
        },
    };
}
