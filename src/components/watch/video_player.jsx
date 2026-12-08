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
import VolumeIcon from '../../../assets/images/watch/vp_volume_icon.svg'
import AudioSubtitlesIcon from '../../../assets/images/watch/vp_audio_subtitles_button_icon.svg'
import ControlsSpeedIcon from '../../../assets/images/watch/vp_controls_speed_button_icon.svg'
import FullscreenEnterIcon from '../../../assets/images/watch/vp_fullscreen_enter_icon.svg'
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
                        <div className="watch-video-back-container">
                            <div className="wv-inner wv-go-back">
                                <button className="vp-util-button" onClick={handleBackButtonClick}>
                                    <img src={ArrowLeft} alt="Go back" />
                                </button>
                            </div>
                        </div>
                        <div className="watch-video-flag-container">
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
                                            <div className="progress-bar-tracker-container">
                                                <div className="progress-bar-tracker">
                                                    <div className="timeline">
                                                        <div className="progress-bar"></div>

                                                        {/* this is where the hover progress indicator(light gray strip) */}
                                                    </div>

                                                    <button className="playhead"></button>
                                                    {/* button red ball  */}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="controls-time-remaining-container">
                                            <span className="time-remaining">2:03:58</span>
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
                                                    <button className="control-button">
                                                        <div className="control-icon">
                                                            <img src={Back10Icon} alt="back 10 seconds" />
                                                        </div>
                                                    </button>
                                                </div>

                                                <div className="control-spacer"></div>

                                                <div className="control-item vp-forward-10">
                                                    <button className="control-button">
                                                        <div className="control-icon">
                                                            <img src={Forward10Icon} alt="forward 10 seconds" />
                                                        </div>
                                                    </button>
                                                </div>

                                                <div className="control-spacer"></div>

                                                <div className="control-item vp-volume">
                                                    <button className="control-button">
                                                        <div className="control-icon">
                                                            <img src={VolumeIcon} alt="volume toggle" />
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
                                                    <button className="utility-button">
                                                        <div className="utility-icon">
                                                            <img src={FullscreenEnterIcon} alt="fullscreen enter" />
                                                        </div>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="vp-controls-spacer"></div>
                                </div>
                            </div>
                        </div>
                    </div>


                </div>
            </div>
        )
    }

    return (
        <div className={`video-player-view ${isCursorIdle ? "is-cursor-idle" : ""}`}>
            <div className="video-player-container">
                <div className="video-canvas" onClick={() => handleStageClick(togglePlay)}>
                    <div className="video-container">
                        <video
                            ref={videoRef}
                            src={`${program?.clip}`}
                            autoPlay
                            muted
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