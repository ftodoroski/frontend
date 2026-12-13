import React, { useRef, useState } from "react";
import '../../../assets/stylesheets/watch.scss'
import ArrowLeft from '../../../assets/images/watch/arrow_left.svg'
import OutlineFlagIcon from '../../../assets/images/watch/outline_flag.svg'
import FilledFlagIcon from '../../../assets/images/watch/filled_flag.svg'
import PlayIcon from '../../../assets/images/watch/vp_play_button_icon.svg'
import PauseIcon from '../../../assets/images/watch/vp_pause_button_icon.svg'
import Back10Icon from '../../../assets/images/watch/vp_back_10_button_icon.svg'
import Forward10Icon from '../../../assets/images/watch/vp_forward_10_button_icon.svg'
import VolumeOnIcon from '../../../assets/images/watch/vp_volume_on_icon.svg'
import VolumeOffIcon from '../../../assets/images/watch/vp_volume_off_icon.svg'
import AudioSubtitlesIcon from '../../../assets/images/watch/vp_audio_subtitles_button_icon.svg'
import ControlsSpeedIcon from '../../../assets/images/watch/vp_controls_speed_button_icon.svg'
import FullscreenEnterIcon from '../../../assets/images/watch/vp_fullscreen_enter_icon.svg'
import FullscreenExitIcon from '../../../assets/images/watch/vp_fullscreen_exit_icon.svg'
import { formatTimeRemaining } from "../../util/ui/format_media_time.js";

const InteractiveStage = ({ 
    playback,
    timeline,
    audio,
    stage,
    program,
}) => {
    const { isPlaying, togglePlay, skipBy } = playback

    const { 
        hoverTime,
        timeRemaining,
        progressBarTrackerRef,
        progressPercent,
        hoverDistance,
        handleTimelineMouseDown,
        handleTimelineMouseMove,
        handleTimelineMouseLeave,
    } = timeline

    const {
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
    } = audio;

    const { 
        isFullscreen,
        toggleFullscreen,
        isFlagged,
        setIsFlagged,
        handleBackButtonClick,
    } = stage

    return (
        <div className="interactive-stage">
            <div className="vp-utility-bar-wrapper">
                <div className="vp-utility-bar-container">
                    <div className="watch-video-back-container" style={{ paddingTop: isFullscreen ? '50px' : undefined}}>
                        <div className="wv-inner wv-go-back">
                            <button className="vp-util-button" onClick={handleBackButtonClick}>
                                <img src={ArrowLeft} alt="Go back" />
                            </button>
                        </div>
                    </div>
                    <div className="watch-video-flag-container" style={{ paddingTop: isFullscreen ? '50px' : undefined }}>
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

                                                {/* Maybe add translateX */}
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

                                            <div
                                                className="control-item vp-volume"
                                                onMouseEnter={handleVolumeMouseEnter} 
                                                onMouseLeave={handleVolumeMouseLeave}
                                            >
                                                <button
                                                    ref={volumeButtonRef}
                                                    type="button"
                                                    className="control-button"
                                                    onClick={() => toggleMute(false)}
                                                    aria-label={isMuted ? "Unmute" : "Mute"}
                                                >
                                                    <div className="control-icon">
                                                        <img
                                                            src={isMuted || volume === 0 ? VolumeOffIcon : VolumeOnIcon}
                                                            alt="volume toggle"
                                                        />
                                                    </div>
                                                </button>
                                            </div>
                                            {/*  */}
                                        </div>

                                        <div className="media-title-slot">
                                            <div className="control-spacer"></div>
                                            <div className="title-slot">
                                                <div className="title-area">{program?.title ?? ""}</div>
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
                                <div className="vp-controls-spacer" style={{ height: isFullscreen ? '50px' : undefined }}></div>
                            </div>
                        </div>
                    </div>
                </div>


            </div>
        </div>
    )
}

export default InteractiveStage