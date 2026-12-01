import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import '../../../assets/stylesheets/watch.scss'
import { useMatch } from "react-router-dom";
import findProgram from "../../util/search/find_program";
import { selectAllPrograms } from "../../features/entities/programs_slice";
import ArrowLeft from '../../../assets/images/watch/arrow_left.svg'
import Flag from '../../../assets/images/watch/flag.svg'


const VideoPlayer = () => {
    const programs = useSelector(selectAllPrograms)
    
    const watchMatch = useMatch('/watch/:programId');
    const programId = watchMatch?.params?.programId
    
    const [program, setProgram] = useState(null)

    useEffect(() => {
        if (Object.keys(programs).length === 0) return;

        setProgram(findProgram(Number(programId), programs))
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
                                <div className="wv-inner">
                                    <button className="vp-util-button">
                                        <img src={ArrowLeft} alt="Go back" />
                                    </button>
                                </div>
                            </div>
                            <div className="watch-video-flag-container">
                                <div className="wv-inner">
                                    <button className="vp-util-button">
                                        <img src={Flag} alt="Report issue" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* player-controls */}
                    <div className="vp-controls-wrapper">
                        <div className="vp-controls-container"></div>
                    </div>
                </div>

                {/* this is rendered conditionlly */}
                <div className="rating-advisory-container"></div>
            </div>
        </div>
    )
}

export default VideoPlayer