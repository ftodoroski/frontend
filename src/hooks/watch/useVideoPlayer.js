import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVideoPlayerIdle } from './useVideoPlayerIdle';
import { useBezel } from './useBezel';
import { useTimeline } from './useTimeline';
import { useVolume } from './useVolume';

export function useVideoPlayer({ canPlay = true, isPostPlayActive = false } = {}) {
    const navigate = useNavigate();
    const videoRef = useRef(null);
    const playerViewRef = useRef(null);
    const lastToggleTimeRef = useRef(0);

    const [isPlaying, setIsPlaying] = useState(canPlay);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isFlagged, setIsFlagged] = useState(false);

    const { bezelData, triggerBezel } = useBezel();
    const timeline = useTimeline({ videoRef, triggerBezel });
    const volume = useVolume({ videoRef, playerViewRef, isFullscreen, triggerBezel });

    const { isCursorIdle, isPausedIdle, handleStageClick } = useVideoPlayerIdle({
        isPlaying,
        isScrubbing: timeline.isScrubbing || volume.isPopoverOpen,
        isDisabled: !canPlay || isPostPlayActive,
    });

    const canPlayRef = useRef(canPlay);
    canPlayRef.current = canPlay;

    const startPlayback = useCallback(() => {
        const video = videoRef.current;
        if (!video || !canPlayRef.current || !video.src) return;

        // Ensure muted is set on the DOM element for browser autoplay policy compliance
        video.muted = volume.props.isMuted;

        const playPromise = video.play();
        if (playPromise !== undefined) {
            playPromise
                .then(() => {
                    setIsPlaying(true);
                })
                .catch((err) => {
                    if (err.name !== 'AbortError') {
                        console.error('Playback failed:', err);
                        setIsPlaying(false);
                    }
                });
        }
    }, [volume.props.isMuted]);

    useEffect(() => {
        if (canPlay) {
            startPlayback();
        }
    }, [canPlay, startPlayback]);

    const togglePlay = useCallback(() => {
        const video = videoRef.current;
        if (!video) return;

        if (video.paused) {
            video.play()?.catch((err) => {
                if (err.name !== 'AbortError') console.error(err);
            });
            setIsPlaying(true);
            triggerBezel('play', 'center');
        } else {
            video.pause();
            setIsPlaying(false);
            triggerBezel('pause', 'center');
        }
    }, [triggerBezel]);

    const toggleFullscreen = useCallback(() => {
        const container = playerViewRef.current;
        if (!container) return;

        if (!document.fullscreenElement) {
            container.requestFullscreen().catch((err) => console.error('Failed to enter fullscreen:', err));
        } else {
            document.exitFullscreen().catch((err) => console.error('Failed to exit fullscreen:', err));
        }
    }, []);

    const handleBackButtonClick = useCallback(() => {
        if (window.history.state?.idx > 0) {
            navigate(-1);
        } else {
            navigate('/browse', { replace: true });
        }
    }, [navigate]);

    useEffect(() => {
        const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
        document.addEventListener('fullscreenchange', onFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
    }, []);

    // Keep latest handlers in a ref so the keyboard listener never goes stale
    const keyHandlersRef = useRef({});
    keyHandlersRef.current = {
        canPlay,
        isPostPlayActive,
        togglePlay,
        skipBy: timeline.skipBy,
        toggleFullscreen,
        toggleMute: volume.toggleMute,
        updateVolume: volume.updateVolume,
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            const handlers = keyHandlersRef.current;
            if (!handlers.canPlay || handlers.isPostPlayActive) return;

            const tag = e.target?.tagName;
            if (
                tag === 'INPUT' ||
                tag === 'TEXTAREA' ||
                e.target?.isContentEditable ||
                e.metaKey ||
                e.ctrlKey ||
                e.altKey
            ) {
                return;
            }

            switch (e.code) {
                case 'Space': {
                    e.preventDefault();
                    const now = performance.now();
                    if (e.repeat && now - lastToggleTimeRef.current < 10) return;
                    lastToggleTimeRef.current = now;
                    handlers.togglePlay();
                    break;
                }
                case 'ArrowLeft':
                    e.preventDefault();
                    handlers.skipBy(-10);
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    handlers.skipBy(10);
                    break;
                case 'KeyF':
                    e.preventDefault();
                    handlers.toggleFullscreen();
                    break;
                case 'KeyM':
                    e.preventDefault();
                    handlers.toggleMute(true);
                    break;
                case 'ArrowUp':
                case 'ArrowDown': {
                    e.preventDefault();
                    const delta = e.code === 'ArrowUp' ? 0.1 : -0.1;
                    const currentVol = videoRef.current?.muted ? 0 : (videoRef.current?.volume ?? 1);
                    handlers.updateVolume(Math.round((currentVol + delta) * 10) / 10, true);
                    break;
                }
                default:
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    return {
        refs: { videoRef, playerViewRef },
        videoEvents: timeline.videoEvents,
        playback: {
            isPlaying,
            togglePlay,
            skipBy: timeline.skipBy,
            startPlayback,
        },
        timeline: timeline.props,
        audio: {
            ...volume.props,
            muteVideo: volume.muteVideo,
        },
        stage: {
            isFullscreen,
            toggleFullscreen,
            isFlagged,
            toggleFlag: () => setIsFlagged((prev) => !prev),
            onBack: handleBackButtonClick,
        },
        overlays: {
            isCursorIdle,
            isPausedIdle,
            bezelData,
            isVolumePopoverOpen: volume.isPopoverOpen,
            onStageClick: isPostPlayActive ? undefined : () => handleStageClick(togglePlay),
        },
    };
}
