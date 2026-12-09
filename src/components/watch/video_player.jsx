import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import '../../../assets/stylesheets/watch.scss'
import { useMatch, useNavigate } from "react-router-dom";
import findProgram from "../../util/search/find_program";
import { selectAllPrograms } from "../../features/entities/programs_slice";
import ArrowLeft from '../../../assets/images/watch/arrow_left.svg'
import OutlineFlagIcon from '../../../assets/images/watch/outline_flag.svg'
import FilledFlagIcon from '../../../assets/images/watch/filled_flag.svg'
import PlayIcon from '../../../assets/images/watch/vp_play_button_icon.svg'
import PauseIcon from '../../../assets/images/watch/vp_pause_button_icon.svg'
import Back10Icon from '../../../assets/images/watch/vp_back_10_button_icon.svg'
import Forward10Icon from '../../../assets/images/watch/vp_forward_10_button_icon.svg'
import VolumeOnIcon from '../../../assets/images/watch/vp_volume_on_icon.svg'
import VolumeoffIcon from '../../../assets/images/watch/vp_volume_off_icon.svg'
import AudioSubtitlesIcon from '../../../assets/images/watch/vp_audio_subtitles_button_icon.svg'
import ControlsSpeedIcon from '../../../assets/images/watch/vp_controls_speed_button_icon.svg'
import FullscreenEnterIcon from '../../../assets/images/watch/vp_fullscreen_enter_icon.svg'
import FullscreenExitIcon from '../../../assets/images/watch/vp_fullscreen_exit_icon.svg'
import { useVideoPlayerIdle } from "../../hooks/useVideoPlayerIdle";
import PausedIdleOverlay from "./overlays/paused_idle_overlay.jsx";
import RatingAdvisory from "./rating_advisory.jsx";
import { useRatingAdvisory } from "../../hooks/useRatingAdvisory.js";
import BezelIndicator from "./overlays/bezel_indicator.jsx";

const VideoPlayer = () => {
    const navigate = useNavigate();

    const programs = useSelector(selectAllPrograms)
    
    const watchMatch = useMatch('/watch/:programId');
    const programId = watchMatch?.params?.programId
    
    const [program, setProgram] = useState(null)
    const [isFlagged, setIsFlagged] = useState(false)

    const videoRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(true);
    const { isCursorIdle, isPausedIdle, handleStageClick } = useVideoPlayerIdle({
        isPlaying,
    });

    const isRatingAdvisoryVisible = useRatingAdvisory({ isCursorIdle, isPausedIdle });
    
    const [bezelData, setBezelData] = useState(null);
    const bezelTimerRef = useRef(null);
    const bezelIdCounter = useRef(0);
    const lastToggleTimeRef = useRef(0);

    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    const progressBarTrackerRef = useRef(null);

    const [isScrubbing, setIsScrubbing] = useState(false);
    const wasPlayingBeforeScrubRef = useRef(false);

    const [hoverDistance, setHoverDistance] = useState(null);

    const playerViewRef = useRef(null);
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        if (Object.keys(programs).length === 0) return;

        setProgram(findProgram(Number(programId), programs))
        console.log(findProgram(Number(programId), programs))

    }, [programs])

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

    // Clean up timer if the user navigates away while it's visible
    useEffect(() => {
        return () => {
            if (bezelTimerRef.current) clearTimeout(bezelTimerRef.current);
        };
    }, []);
     
    const handleBackButtonClick = () => {
        if (window.history.state && window.history.state.idx > 0) {
            navigate(-1);
        } else {
            navigate('/browse', { replace: true });
        }
    }

    const renderInteractiveState = () => {
        return (
            <div className="interactive-stage">
                <div className="vp-utility-bar-wrapper">
                    <div className="vp-utility-bar-container">
                        <div className="watch-video-back-container" style={{ paddingTop: isFullscreen ? '50px' : null}}>
                            <div className="wv-inner wv-go-back">
                                <button className="vp-util-button" onClick={handleBackButtonClick}>
                                    <img src={ArrowLeft} alt="Go back" />
                                </button>
                            </div>
                        </div>
                        <div className="watch-video-flag-container" style={{ paddingTop: isFullscreen ? '50px' : null }}>
                            <div className="wv-inner wv-flag">
                                <button
                                    type="button"
                                    aria-label="Report issue"
                                    aria-pressed={isFlagged}
                                    className="vp-util-button"
                                    onClick={() => setIsFlagged((prev) => !prev)}
                                >
                                    <img src={isFlagged ? FilledFlagIcon : OutlineFlagIcon} alt="Report issue" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* player-controls */}
                <div className="vp-controls-wrapper">
                    <div className="layer-1">
                        <div className="layer-2">
                            <div className="layer-3">
                                <div className="vp-controls-container">
                                    <div className="progress-bar-container">
                                        <div className="progress-bar-tracker-wrapper">
                                            <div
                                                className="progress-bar-tracker-container"
                                                ref={progressBarTrackerRef}
                                                onMouseDown={handleTimelineMouseDown}
                                                onMouseMove={handleTimelineMouseMove}
                                                onMouseLeave={handleTimelineMouseLeave}
                                            >
                                                <div className="progress-bar-tracker" style={{ height: hoverDistance !== null ? '7.5px' : '3.75px' }}>
                                                    <div className="timeline">
                                                        <div
                                                            className="progress-bar"
                                                            style={{ width: `${progressPercent}%` }}
                                                        ></div>

                                                        {/* this is where the hover progress indicator(light gray strip) */}
                                                        {hoverDistance !== null && (
                                                            <div
                                                                className="hover-progress-bar-indicator"
                                                                style={{ left: `${hoverDistance}%` }}
                                                            ></div>
                                                        )}
                                                    </div>

                                                    <button
                                                        type="button"
                                                        className="playhead"
                                                        style={{ left: `calc(${progressPercent}% - 7.5px)` }}
                                                    ></button>

                                                    {hoverDistance !== null && (
                                                        <div
                                                            className="timeline-hover-preview"
                                                            style={{ left: `${hoverDistance}%` }}
                                                        >
                                                            <div className="timeline-hover-preview-wrapper">
                                                                <div className="timeline-hover-preview-container">
                                                                    <div className="trick-play-time">{formatTimeRemaining(hoverTime)}</div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="controls-time-remaining-container">
                                            <span className="time-remaining">{formatTimeRemaining(timeRemaining)}</span>
                                        </div>
                                    </div>
                                    <div className="vp-controls-spacer"></div>
                                    <div className="vp-control-buttons-wrapper">
                                        <div className="vp-control-buttons-container">
                                            <div className="control-bar">
                                                <div className="control-item vp-pause-play">
                                                    <button className="control-button" onClick={togglePlay}>
                                                        <div className="control-icon">
                                                            <img src={isPlaying ? PauseIcon : PlayIcon} alt="play" />
                                                        </div>
                                                    </button>
                                                </div>

                                                <div className="control-spacer"></div>

                                                <div className="control-item vp-back-10">
                                                    <button className="control-button" onClick={() => skipBy(-10)}>
                                                        <div className="control-icon">
                                                            <img src={Back10Icon} alt="back 10 seconds" />
                                                        </div>
                                                    </button>
                                                </div>

                                                <div className="control-spacer"></div>

                                                <div className="control-item vp-forward-10">
                                                    <button className="control-button" onClick={() => skipBy(10)}>
                                                        <div className="control-icon">
                                                            <img src={Forward10Icon} alt="forward 10 seconds" />
                                                        </div>
                                                    </button>
                                                </div>

                                                <div className="control-spacer"></div>

                                                <div className="control-item vp-volume">
                                                    <button className="control-button">
                                                        <div className="control-icon">
                                                            <img src={VolumeOnIcon} alt="volume toggle" />
                                                        </div>
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="media-title-slot">
                                                <div className="control-spacer"></div>
                                                <div className="title-slot">
                                                    <div className="title-area">{`${program?.title}`}</div>
                                                </div>
                                            </div>

                                            <div className="utility-controls-bar">
                                                <div className="control-spacer"></div>
                                                <div className="control-spacer"></div>

                                                <div className="utility-item uc-audio-subtitles">
                                                    <button className="utility-button">
                                                        <div className="utility-icon">
                                                            <img src={AudioSubtitlesIcon} alt="audio and subtitles" />
                                                        </div>
                                                    </button>
                                                </div>

                                                <div className="control-spacer"></div>

                                                <div className="utility-item uc-playback-speed">
                                                    <button className="utility-button">
                                                        <div className="utility-icon">
                                                            <img src={ControlsSpeedIcon} alt="playback speed" />
                                                        </div>
                                                    </button>
                                                </div>

                                                <div className="control-spacer"></div>

                                                <div className="utility-item uc-fullscreen">
                                                    <button className="utility-button" onClick={toggleFullscreen}>
                                                        <div className="utility-icon">
                                                            <img 
                                                                src={isFullscreen ? FullscreenExitIcon : FullscreenEnterIcon}
                                                                alt={isFullscreen ? "fullscreen exit" : "fullscreen enter"}
                                                            />
                                                        </div>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="vp-controls-spacer" style={{ height: isFullscreen ? '50px' : null }}></div>
                                </div>
                            </div>
                        </div>
                    </div>


                </div>
            </div>
        )
    }

// 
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

    const formatTimeRemaining = (seconds) => {
        if (!Number.isFinite(seconds) || seconds < 0) return "0:00";

        const totalSeconds = Math.floor(seconds);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const secs = totalSeconds % 60;

        const paddedSecs = String(secs).padStart(2, "0");

        if (hours > 0) {
            const paddedMins = String(minutes).padStart(2, "0");
            return `${hours}:${paddedMins}:${paddedSecs}`;
        }

        return `${minutes}:${paddedSecs}`;
    };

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

    const timeRemaining = Math.max(0, duration - currentTime);

    const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

    const hoverTime = hoverDistance !== null ? (hoverDistance / 100) * duration : null;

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

// 
    return (
        <div 
            ref={playerViewRef}
            className={`video-player-view ${isCursorIdle ? "is-cursor-idle" : ""}`}
        >
            <div className="video-player-container">
                <div className="video-canvas" onClick={() => handleStageClick(togglePlay)}>
                    <div className="video-container">
                        <video
                            ref={videoRef}
                            src={`${program?.clip}`}
                            autoPlay
                            muted
                            onLoadedMetadata={handleLoadedMetadata}
                            onTimeUpdate={handleTimeUpdate}
                        ></video>
                    </div>
                </div>

                {/* this is where the overlay is conditinally rendered; evidence-overlay-container */}
                {!isCursorIdle && renderInteractiveState()}

                {/* this is rendered conditionlly */}
                {isRatingAdvisoryVisible && program && (
                    <RatingAdvisory programRating={program.rating} />
                )}
            </div>
            {isPausedIdle && <PausedIdleOverlay program={program}/>}
            {bezelData && (
                <BezelIndicator
                    key={bezelData.id}
                    action={bezelData.action}
                    zone={bezelData.zone}
                />
            )}
        </div>
    )
}

export default VideoPlayer