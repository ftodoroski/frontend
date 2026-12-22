import React, { useCallback, useEffect, useRef, useState } from "react";
import '../../../assets/stylesheets/watch.scss';
import BackToButtonIcon from '../../../assets/images/watch/back_to_button_icon.svg';
import OutlineLikeIcon from '../../../assets/images/browse_icons/like_icon.svg';
import FilledLikeIcon from '../../../assets/images/browse_icons/like_filled_icon.svg';
import { useNavigate } from "react-router-dom";

const PostPlayView = ({
    watchedProgram,
    recommendedProgram,
    initialCountdown = 15,
    hasTrailerStarted = false,
    onTrailerStart,
}) => {
    const navigate = useNavigate();
    const trailerVideoRef = useRef(null);
    const resumeTimeoutRef = useRef(null);

    const [isWatchedProgramLiked, setIsWatchedProgramLiked] = useState(false);
    const [trailerPhase, setTrailerPhase] = useState("countdown"); // 'countdown' | 'playing' | 'ended'
    const [countdownSeconds, setCountdownSeconds] = useState(initialCountdown);
    const [isAwayFromTab, setIsAwayFromTab] = useState(false);

    const [isSecondaryHovered, setIsSecondaryHovered] = useState(false);

    useEffect(() => {
        setCountdownSeconds(initialCountdown);
    }, [initialCountdown]);

    const startTrailerPlayback = useCallback(() => {
        setTrailerPhase("playing");
        onTrailerStart?.();

        const video = trailerVideoRef.current;
        if (!video) return;

        video.muted = true;
        video.currentTime = 0;
        video.play()?.catch((err) => {
            if (err.name !== "AbortError") {
                console.error("Trailer playback failed:", err);
            }
        });
    }, [onTrailerStart]);

    useEffect(() => {
        if (trailerPhase !== "countdown") return;

        const timerId = setInterval(() => {
            setCountdownSeconds((prev) => {
                if (prev <= 1) {
                    clearInterval(timerId);
                    startTrailerPlayback();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timerId);
    }, [trailerPhase, startTrailerPlayback]);

    useEffect(() => {
        if (trailerPhase !== "playing") {
            clearTimeout(resumeTimeoutRef.current);
            setIsAwayFromTab(false);
            return;
        }

        const handlePauseForAway = () => {
            clearTimeout(resumeTimeoutRef.current);
            setIsAwayFromTab(true);
            const video = trailerVideoRef.current;
            if (video && !video.paused) {
                video.pause();
            }
        };

        const handleResumeOnReturn = () => {
            if (document.hidden) return;
            clearTimeout(resumeTimeoutRef.current);

            resumeTimeoutRef.current = setTimeout(() => {
                if (document.hidden) return;
                setIsAwayFromTab(false);

                const video = trailerVideoRef.current;
                if (video && video.paused) {
                    video.muted = true;
                    video.play()?.catch((err) => {
                        if (err.name !== "AbortError") {
                            console.error("Trailer resume failed:", err);
                        }
                    });
                }
            }, 400);
        };

        const handleVisibilityChange = () => {
            if (document.hidden) {
                handlePauseForAway();
            } else {
                handleResumeOnReturn();
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        window.addEventListener("blur", handlePauseForAway);
        window.addEventListener("focus", handleResumeOnReturn);

        return () => {
            clearTimeout(resumeTimeoutRef.current);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            window.removeEventListener("blur", handlePauseForAway);
            window.removeEventListener("focus", handleResumeOnReturn);
        };
    }, [trailerPhase]);

    const handleBackNavigation = () => {
        navigate(-1);
    };

    const handlePlayRecommended = () => {
        if (!recommendedProgram?.id) return;
        navigate(`/watch/${recommendedProgram.id}`, { replace: true });
    };

    const handleMoreInfo = () => {
        if (!recommendedProgram?.id) return;
        navigate(`/title/${recommendedProgram.id}`);
    };

    const handleTrailerEnded = () => {
        clearTimeout(resumeTimeoutRef.current);
        setIsAwayFromTab(false);
        setTrailerPhase("ended");
    };

    const isTrailerPlaying = trailerPhase === "playing";

    return (
        <div
            className={`post-play-view ${isTrailerPlaying ? "is-trailer-playing" : ""} ${hasTrailerStarted ? "has-trailer-started" : ""
                } ${isAwayFromTab ? "is-away-from-tab" : ""}`}
        >
            <button
                type="button"
                className="back-to-browse-button"
                onClick={handleBackNavigation}
            >
                <img
                    src={BackToButtonIcon}
                    alt="back to browser"
                    className="back-to-browse-button-icon"
                />
                <div>Back to Browse</div>
            </button>

            {/* background image and video */}
            <div className="background-video-container">
                <div className="background-video">
                    <div className="bv-layer-1">
                        <div className="bv-layer-2">
                            <video
                                ref={trailerVideoRef}
                                src={recommendedProgram?.clip}
                                muted
                                preload="auto"
                                onEnded={handleTrailerEnded}
                            />
                        </div>
                    </div>
                </div>

                <div
                    className="background-video-cover-image"
                    style={{
                        backgroundImage: recommendedProgram?.background
                            ? `url(${recommendedProgram.background})`
                            : "none",
                    }}
                />
            </div>

            {/* gradient cover left */}
            <div className="post-play-background-gradient-left"></div>

            {/* gradient cover right */}
            <div className="post-play-background-gradient-right"></div>

            {/* title metadata */}
            <div className="post-play-title-metadata">
                <div className="promoted-video-container">
                    {recommendedProgram?.logo && (
                        <div className="promoted-video-logo">
                            <img
                                src={recommendedProgram.logo}
                                alt={recommendedProgram.title || "Program logo"}
                            />
                        </div>
                    )}

                    <div className="promoted-video-synopsis">{recommendedProgram?.description}</div>

                    <div className="promoted-video-actions">
                        <button
                            type="button"
                            className={`pv-play-button ${!isSecondaryHovered && trailerPhase === "countdown" ? 'is-primary' : ''}`}
                            onClick={handlePlayRecommended}
                        >
                            <span>Play</span>
                        </button>

                        {trailerPhase === "countdown" && (
                            <button
                                type="button"
                                className="pv-trailer-countdown-button"
                                onClick={startTrailerPlayback}
                                onMouseEnter={() => setIsSecondaryHovered(true)}
                                onMouseLeave={() => setIsSecondaryHovered(false)}
                            >
                                <span>Trailer in {countdownSeconds}</span>
                            </button>
                        )}

                        {(trailerPhase === "playing" || trailerPhase === "ended") && (
                            <button
                                type="button"
                                className="pv-more-info-button"
                                onClick={handleMoreInfo}
                            >
                                <span>More Info</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* credits pip card */}
            {!hasTrailerStarted && (
                <div className="credits-pip-card">
                    <div className="post-play-rating-wrapper">
                        <div className="post-play-rating-container">
                            <div className="post-play-rating">
                                <span className="post-play-title">{watchedProgram?.title}</span>
                                <div className="post-play-thumbs-wrapper">
                                    <div className="post-play-thumbs-container">
                                        <button
                                            type="button"
                                            className="post-play-thumbs-button"
                                            aria-pressed={isWatchedProgramLiked}
                                            onClick={() => setIsWatchedProgramLiked((prev) => !prev)}
                                        >
                                            <img
                                                src={isWatchedProgramLiked ? FilledLikeIcon : OutlineLikeIcon}
                                                alt={isWatchedProgramLiked ? "unlike" : "like"}
                                            />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PostPlayView;
