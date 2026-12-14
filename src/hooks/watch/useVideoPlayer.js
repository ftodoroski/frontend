import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVideoPlayerIdle } from './useVideoPlayerIdle';
import { useBezel } from './useBezel';
import { useTimeline } from './useTimeline';
import { useVolume } from './useVolume';

export function useVideoPlayer() {
    const navigate = useNavigate();
    const videoRef = useRef(null);
    const playerViewRef = useRef(null);
    const lastToggleTimeRef = useRef(0);

    const [isPlaying, setIsPlaying] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isFlagged, setIsFlagged] = useState(false);

    const { bezelData, triggerBezel } = useBezel();
    const timeline = useTimeline({ videoRef, triggerBezel });
    const volume = useVolume({ videoRef, playerViewRef, isFullscreen, triggerBezel });

    const { isCursorIdle, isPausedIdle, handleStageClick } = useVideoPlayerIdle({
        isPlaying,
        isScrubbing: timeline.isScrubbing || volume.isPopoverOpen,
    });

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
        togglePlay,
        skipBy: timeline.skipBy,
        toggleFullscreen,
        toggleMute: volume.toggleMute,
        updateVolume: volume.updateVolume,
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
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

            const handlers = keyHandlersRef.current;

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
        },
        timeline: timeline.props,
        audio: volume.props,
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
            onStageClick: () => handleStageClick(togglePlay),
        },
    };
}