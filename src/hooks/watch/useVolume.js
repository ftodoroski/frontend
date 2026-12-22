import { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';

const POPOVER_GAP_PX = 12;

export function useVolume({ videoRef, playerViewRef, isFullscreen, triggerBezel }) {
    const sliderRef = useRef(null);
    const buttonRef = useRef(null);
    const popoverRef = useRef(null);
    const lastVolumeRef = useRef(1);
    const hoverTimerRef = useRef(null);

    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(true);
    const [isHovered, setIsHovered] = useState(false);
    const [isScrubbing, setIsScrubbing] = useState(false);
    const [popoverPos, setPopoverPos] = useState({ top: 0, left: 0 });

    const effectivePercent = isMuted ? 0 : volume * 100;
    const isPopoverOpen = isHovered || isScrubbing;

    const updateVolume = useCallback((newVolume, showBezel = false) => {
        const video = videoRef.current;
        if (!video) return;

        const clamped = Math.min(1, Math.max(0, newVolume));
        video.volume = clamped;
        video.muted = clamped === 0;

        setVolume(clamped);
        setIsMuted(clamped === 0);
        if (clamped > 0) lastVolumeRef.current = clamped;

        if (showBezel) {
            triggerBezel(clamped === 0 ? 'volume_mute' : 'volume_up', 'center');
        }
    }, [videoRef, triggerBezel]);

    const toggleMute = useCallback((showBezel = false) => {
        const video = videoRef.current;
        if (!video) return;

        if (video.muted || video.volume === 0) {
            const restoreVolume = lastVolumeRef.current > 0 ? lastVolumeRef.current : 1;
            video.muted = false;
            video.volume = restoreVolume;
            setIsMuted(false);
            setVolume(restoreVolume);
            if (showBezel) triggerBezel('volume_up', 'center');
        } else {
            lastVolumeRef.current = video.volume;
            video.muted = true;
            setIsMuted(true);
            if (showBezel) triggerBezel('volume_mute', 'center');
        }
    }, [videoRef, triggerBezel]);

    const muteVideo = useCallback(() => {
        const video = videoRef.current;
        if (!video) return;

        if (!video.muted && video.volume > 0) {
            lastVolumeRef.current = video.volume;
        }
        video.muted = true;
        setIsMuted(true);
    }, [videoRef]);

    const scrubToClientY = useCallback((clientY) => {
        const slider = sliderRef.current;
        if (!slider) return;

        const rect = slider.getBoundingClientRect();
        const ratio = 1 - Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
        updateVolume(ratio, false);
    }, [updateVolume]);

    const handleMouseDown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        setIsScrubbing(true);
        scrubToClientY(e.clientY);
    };

    const handleMouseEnter = () => {
        clearTimeout(hoverTimerRef.current);
        setIsHovered(true);
    };

    const handleMouseLeave = () => {
        hoverTimerRef.current = setTimeout(() => setIsHovered(false), 150);
    };

    useEffect(() => () => clearTimeout(hoverTimerRef.current), []);

    useEffect(() => {
        if (!isScrubbing) return;

        const onWindowMove = (e) => scrubToClientY(e.clientY);
        const onWindowUp = () => setIsScrubbing(false);

        window.addEventListener('mousemove', onWindowMove);
        window.addEventListener('mouseup', onWindowUp);
        window.addEventListener('blur', onWindowUp);
        return () => {
            window.removeEventListener('mousemove', onWindowMove);
            window.removeEventListener('mouseup', onWindowUp);
            window.removeEventListener('blur', onWindowUp);
        };
    }, [isScrubbing, scrubToClientY]);

    useLayoutEffect(() => {
        if (!isPopoverOpen) return;

        const updatePosition = () => {
            const button = buttonRef.current;
            const popover = popoverRef.current;
            const container = playerViewRef.current;
            if (!button || !popover || !container) return;

            const buttonRect = button.getBoundingClientRect();
            const popoverRect = popover.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();

            const left = (buttonRect.left - containerRect.left) + (buttonRect.width / 2) - (popoverRect.width / 2);
            const top = (buttonRect.top - containerRect.top) - popoverRect.height - POPOVER_GAP_PX;

            setPopoverPos({ top, left });
        };

        updatePosition();
        window.addEventListener('resize', updatePosition);
        return () => window.removeEventListener('resize', updatePosition);
    }, [isPopoverOpen, isFullscreen, playerViewRef]);

    return {
        isPopoverOpen,
        updateVolume,
        toggleMute,
        muteVideo,
        props: {
            sliderRef,
            buttonRef,
            popoverRef,
            volume,
            isMuted,
            effectivePercent,
            popoverPos,
            toggleMute,
            onMouseDown: handleMouseDown,
            onMouseEnter: handleMouseEnter,
            onMouseLeave: handleMouseLeave,
        },
    };
}
