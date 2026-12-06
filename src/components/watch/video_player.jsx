import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import '../../../assets/stylesheets/watch.scss'
import { useMatch } from "react-router-dom";
import findProgram from "../../util/search/find_program";
import { selectAllPrograms } from "../../features/entities/programs_slice";
import ArrowLeft from '../../../assets/images/watch/arrow_left.svg'
import Flag from '../../../assets/images/watch/flag.svg'
import PlayIcon from '../../../assets/images/watch/vp_play_button_icon.svg' 
import Back10Icon from '../../../assets/images/watch/vp_back_10_button_icon.svg'
import Forward10Icon from '../../../assets/images/watch/vp_forward_10_button_icon.svg'
import VolumeIcon from '../../../assets/images/watch/vp_volume_icon.svg'
import AudioSubtitlesIcon from '../../../assets/images/watch/vp_audio_subtitles_button_icon.svg'
import ControlsSpeedIcon from '../../../assets/images/watch/vp_controls_speed_button_icon.svg'
import FullscreenEnterIcon from '../../../assets/images/watch/vp_fullscreen_enter_icon.svg'

const VideoPlayer = () => {
    const programs = useSelector(selectAllPrograms)
    
    const watchMatch = useMatch('/watch/:programId');
    const programId = watchMatch?.params?.programId
    
    const [program, setProgram] = useState(null)

    useEffect(() => {
        if (Object.keys(programs).length === 0) return;

        setProgram(findProgram(Number(programId), programs))
        console.log(findProgram(Number(programId), programs))

    }, [programs])

    return (
        <div className="video-player-view">
            <div className="video-player-container">
                <div className="video-canvas">
                    <div className="video-container">
                        <video 
                            src={`${program?.clip}`}
                            autoPlay
                            muted
                        ></video>
                    </div>
                </div>

                {/* this is where the overlay is conditinally rendered; evidence-overlay-container */}
                <div className="interactive-stage">
                    <div className="vp-utility-bar-wrapper">
                        <div className="vp-utility-bar-container">
                            <div className="watch-video-back-container">
                                <div className="wv-inner wv-go-back">
                                    <button className="vp-util-button">
                                        <img src={ArrowLeft} alt="Go back" />
                                    </button>
                                </div>
                            </div>
                            <div className="watch-video-flag-container">
                                <div className="wv-inner wv-flag">
                                    <button className="vp-util-button">
                                        <img src={Flag} alt="Report issue" />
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
                                                        <button className="control-button">
                                                            <div className="control-icon">
                                                                <img src={PlayIcon} alt="play" />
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

                {/* this is rendered conditionlly */}
                <div className="rating-advisory-container"></div>
            </div>
        </div>
    )
}

export default VideoPlayer