import { useState, useEffect, useRef, useCallback, useLayoutEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVideoPlayerIdle } from './useVideoPlayerIdle';


export function useVideoPlayer() {
    const navigate = useNavigate();

    const playerViewRef = useRef(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    
    const [isFlagged, setIsFlagged] = useState(false)
    
    const [hoverDistance, setHoverDistance] = useState(null);
    
    const videoRef = useRef(null);
    const progressBarTrackerRef = useRef(null);
    
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    
    const [isScrubbing, setIsScrubbing] = useState(false);
    const wasPlayingBeforeScrubRef = useRef(false);
    
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(true);
    const [isVolumeHovered, setIsVolumeHovered] = useState(false);
    const [isVolumeScrubbing, setIsVolumeScrubbing] = useState(false);

    const effectiveVolumePercent = isMuted ? 0 : volume * 100;
    const showVolumePopover = isVolumeHovered || isVolumeScrubbing;

    const [isPlaying, setIsPlaying] = useState(true);
    const { isCursorIdle, isPausedIdle, handleStageClick } = useVideoPlayerIdle({
        isPlaying, 
        isScrubbing: isScrubbing || showVolumePopover,
    });

    const [bezelData, setBezelData] = useState(null);
    const bezelTimerRef = useRef(null);
    const bezelIdCounter = useRef(0);
    const lastToggleTimeRef = useRef(0);

    const timeRemaining = Math.max(0, duration - currentTime);
    const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
    const hoverTime = hoverDistance !== null ? (hoverDistance / 100) * duration : null;

    const volumeSliderRef = useRef(null);
    const lastVolumeRef = useRef(1);

    const volumeHoverTimerRef = useRef(null);

    const volumeButtonRef = useRef(null);
    const volumePopoverRef = useRef(null);
    const [volumePopoverPos, setVolumePopoverPos] = useState({ top: 0, left: 0 });

    useLayoutEffect(() => {
        if (!showVolumePopover) return;

        const updatePopoverPosition = () => {
            const button = volumeButtonRef.current;
            const popover = volumePopoverRef.current;
            const container = playerViewRef.current;
            if (!button || !popover || !container) return;

            const buttonRect = button.getBoundingClientRect();
            const popoverRect = popover.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();

            const GAP = 12; // pixels above the volume button

            // Center horizontally over the volume button
            const buttonCenterX = buttonRect.left - containerRect.left + buttonRect.width / 2;
            const left = buttonCenterX - popoverRect.width / 2;

            // Place GAP pixels above the top edge of the volume button
            const buttonTopY = buttonRect.top - containerRect.top;
            const top = buttonTopY - popoverRect.height - GAP;

            setVolumePopoverPos({ top, left });
        };

        updatePopoverPosition();
        window.addEventListener("resize", updatePopoverPosition);
        return () => window.removeEventListener("resize", updatePopoverPosition);
    }, [showVolumePopover, isFullscreen]);

    const handleVolumeMouseEnter = () => {
        clearTimeout(volumeHoverTimerRef.current);
        setIsVolumeHovered(true);
    };

    const handleVolumeMouseLeave = () => {
        volumeHoverTimerRef.current = setTimeout(() => {
            setIsVolumeHovered(false);
        }, 150);
    };

    const updateVolume = (newVolume, showBezel = false) => {
        const video = videoRef.current;
        if (!video) return;

        const clamped = Math.min(1, Math.max(0, newVolume));
        video.volume = clamped;
        video.muted = clamped === 0;

        setVolume(clamped);
        setIsMuted(clamped === 0);

        if (clamped > 0) {
            lastVolumeRef.current = clamped;
        }

        if (showBezel) {
            triggerBezel(clamped === 0 ? "volume_mute" : "volume_up", "center");
        }
    };

    const toggleMute = (showBezel = false) => {
        const video = videoRef.current;
        if (!video) return;

        if (video.muted || video.volume === 0) {
            const restoreVolume = lastVolumeRef.current > 0 ? lastVolumeRef.current : 1;
            video.muted = false;
            video.volume = restoreVolume;
            setIsMuted(false);
            setVolume(restoreVolume);
            if (showBezel) triggerBezel("volume_up", "center");
        } else {
            lastVolumeRef.current = video.volume;
            video.muted = true;
            setIsMuted(true);
            if (showBezel) triggerBezel("volume_mute", "center");
        }
    };

    const scrubVolumeToClientY = (clientY) => {
        const slider = volumeSliderRef.current;
        if (!slider) return;

        const rect = slider.getBoundingClientRect();
        const ratio = 1 - Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
        updateVolume(ratio, false);
    };

    const handleVolumeMouseDown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();

        setIsVolumeScrubbing(true);
        scrubVolumeToClientY(e.clientY);
    };

    useEffect(() => {
        if (!isVolumeScrubbing) return;

        const handleWindowMouseMove = (e) => scrubVolumeToClientY(e.clientY);
        const handleWindowMouseUp = () => setIsVolumeScrubbing(false);

        window.addEventListener("mousemove", handleWindowMouseMove);
        window.addEventListener("mouseup", handleWindowMouseUp);
        window.addEventListener("blur", handleWindowMouseUp);

        return () => {
            window.removeEventListener("mousemove", handleWindowMouseMove);
            window.removeEventListener("mouseup", handleWindowMouseUp);
            window.removeEventListener("blur", handleWindowMouseUp);
        };
    }, [isVolumeScrubbing]);

    
    const handleBackButtonClick = () => {
        if (window.history.state && window.history.state.idx > 0) {
            navigate(-1);
        } else {
            navigate('/browse', { replace: true });
        }
    }
    
    const seekToClientX = (clientX) => {
        const video = videoRef.current;
        const tracker = progressBarTrackerRef.current;
        if (!video || !tracker || !duration) return;

        const rect = tracker.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        const newTime = ratio * duration;

        video.currentTime = newTime;
        setCurrentTime(newTime);
    };
    
    const handleTimelineMouseDown = (e) => {
        // Only respond to left mouse button
        if (e.button !== 0) return;
        e.preventDefault();

        const video = videoRef.current;
        if (!video || !duration) return;

        wasPlayingBeforeScrubRef.current = !video.paused;
        if (!video.paused) {
            video.pause();
        }

        setIsScrubbing(true);
        seekToClientX(e.clientX);
    };
    
    const handleTimelineMouseMove = (e) => {
        const tracker = progressBarTrackerRef.current;
        if (!tracker || !duration) return;

        const rect = tracker.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        setHoverDistance(ratio * 100);
    };
    
    const handleTimelineMouseLeave = () => {
        setHoverDistance(null);
    };
    
    const togglePlay = () => {
        const video = videoRef.current;
        if (!video) return;

        if (video.paused) {
            const playPromise = video.play();
            if (playPromise !== undefined) {
                playPromise.catch((err) => {
                    // Ignore AbortError caused by rapid pause() calls while holding spacebar
                    if (err.name !== 'AbortError') {
                        console.error(err);
                    }
                });
            }
            setIsPlaying(true);
            triggerBezel('play', 'center');
        } else {
            video.pause();
            setIsPlaying(false);
            triggerBezel('pause', 'center');
        }
    }
    
    const skipBy = (seconds) => {
        const video = videoRef.current;
        if (!video || !Number.isFinite(video.duration)) return;

        const targetTime = Math.min(
            video.duration,
            Math.max(0, video.currentTime + seconds)
        );

        video.currentTime = targetTime;
        setCurrentTime(targetTime);

        if (seconds < 0) {
            triggerBezel('back_10', 'left');
        } else {
            triggerBezel('forward_10', 'right');
        }
    };
    
    const toggleFullscreen = () => {
        const container = playerViewRef.current;
        if (!container) return;

        if (!document.fullscreenElement) {
            container.requestFullscreen().catch((err) => {
                console.error("Failed to enter fullscreen:", err);
            });
        } else {
            document.exitFullscreen().catch((err) => {
                console.error("Failed to exit fullscreen:", err);
            });
        }
    };
    
    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(Boolean(document.fullscreenElement));
        };

        document.addEventListener("fullscreenchange", handleFullscreenChange);
        return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
    }, []);
    
    useEffect(() => {
        if (!isScrubbing) return;

        const handleWindowMouseMove = (e) => {
            seekToClientX(e.clientX);
        };

        const handleWindowMouseUp = () => {
            setIsScrubbing(false);
            const video = videoRef.current;
            if (video && wasPlayingBeforeScrubRef.current) {
                video.play().catch(() => { });
            }
        };

        window.addEventListener("mousemove", handleWindowMouseMove);
        window.addEventListener("mouseup", handleWindowMouseUp);

        return () => {
            window.removeEventListener("mousemove", handleWindowMouseMove);
            window.removeEventListener("mouseup", handleWindowMouseUp);
        };
    }, [isScrubbing, duration]);
    
    const handleLoadedMetadata = () => {
        const video = videoRef.current;
        if (!video) return;
        setDuration(video.duration || 0);
    };
    
    const handleTimeUpdate = () => {
        const video = videoRef.current;
        if (!video) return;
        setCurrentTime(video.currentTime || 0);
    };
    
    useEffect(() => {
        const handleKeyDown = (e) => {
            const tag = e.target?.tagName;
            if (
                tag === "INPUT" ||
                tag === "TEXTAREA" ||
                e.target?.isContentEditable ||
                e.metaKey ||
                e.ctrlKey ||
                e.altKey
            ) {
                return;
            }

            if (e.code === "Space" || e.key === " ") {
                e.preventDefault();

                const now = performance.now();
                if (e.repeat && now - lastToggleTimeRef.current < 10) {
                    return;
                }

                lastToggleTimeRef.current = now;
                togglePlay();
            }

            if (e.code === "ArrowLeft") {
                e.preventDefault();
                skipBy(-10);
            } else if (e.code === "ArrowRight") {
                e.preventDefault();
                skipBy(10);
            }

            if (e.code === "KeyF") {
                e.preventDefault();
                toggleFullscreen();
            }

            if (e.code === "KeyM") {
                e.preventDefault();
                toggleMute(true);
            } else if (e.code === "ArrowUp") {
                e.preventDefault();
                const currentVol = videoRef.current?.muted ? 0 : (videoRef.current?.volume ?? 1);
                updateVolume(Math.round((currentVol + 0.1) * 10) / 10, true);
            } else if (e.code === "ArrowDown") {
                e.preventDefault();
                const currentVol = videoRef.current?.muted ? 0 : (videoRef.current?.volume ?? 1);
                updateVolume(Math.round((currentVol - 0.1) * 10) / 10, true);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);
    
    const triggerBezel = (action, zone = 'center') => {
        if (bezelTimerRef.current) {
            clearTimeout(bezelTimerRef.current);
        }

        bezelIdCounter.current += 1;

        setBezelData({
            id: bezelIdCounter.current,
            action,
            zone
        });

        bezelTimerRef.current = setTimeout(() => {
            setBezelData(null);
            bezelTimerRef.current = null;
        }, 800);
    };

    useEffect(() => {
        // Clear timer for bezel on unmount
        return () => {
            if (bezelTimerRef.current) clearTimeout(bezelTimerRef.current);
        };
    }, []);

    return {
        // Core DOM Refs
        videoRef,
        playerViewRef,
        progressBarTrackerRef,

        // Video Element Events
        handleLoadedMetadata,
        handleTimeUpdate,

        // Playback State & Controls
        isPlaying,
        togglePlay,
        skipBy,

        // Timeline State & Handlers
        hoverTime,
        timeRemaining,
        progressPercent,
        hoverDistance,
        handleTimelineMouseDown,
        handleTimelineMouseMove,
        handleTimelineMouseLeave,

        // Stage & Overlay UI
        isCursorIdle,
        isPausedIdle,
        handleStageClick,
        bezelData,

        // Window & Navigation Actions
        isFullscreen,
        toggleFullscreen,
        isFlagged,
        setIsFlagged,
        handleBackButtonClick,

        // Volume State & Handlers
        volumeSliderRef,
        volume,
        isMuted,
        isVolumeHovered,
        setIsVolumeHovered,
        isVolumeScrubbing,
        toggleMute,
        handleVolumeMouseDown,
        effectiveVolumePercent,
        showVolumePopover, 
        handleVolumeMouseEnter,
        handleVolumeMouseLeave, 
        volumeButtonRef, 
        volumePopoverRef, 
        volumePopoverPos,
    };
}