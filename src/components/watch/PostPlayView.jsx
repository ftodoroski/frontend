import React from "react";
import '../../../assets/stylesheets/watch.scss'
import BackToButtonIcon from '../../../assets/images/watch/back_to_button_icon.svg'
import getRandomProgram from "../../util/recommendations/get_random_program";
import OutlineLikeIcon from '../../../assets/images/browse_icons/like_icon.svg'
import FilledLikeIcon from '../../../assets/images/browse_icons/like_filled_icon.svg'

const PostPlayView = ({ programId, programs }) => {
    const recommendedProgram = getRandomProgram(programs, programId)
    console.log(recommendedProgram);
    
    
    return (
        <div className="post-play-view">
            <button className="back-to-browse-button">
                <img 
                    src={BackToButtonIcon} 
                    alt="back to browser" 
                    className="back-to-browse-button-icon"
                />
                <div>Back to Browse</div>
            </button>

            {/* background image and video*/}
            <div className="background-video-container">
                <div className="background-video">
                    <div className="bv-layer-1">
                        <div className="bv-layer-2">
                            <video 
                                src={recommendedProgram?.clip}
                                // autoPlay
                                muted
                            ></video>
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
                    <div className="promoted-video-logo">
                        <img src={recommendedProgram?.logo} alt={recommendedProgram?.title}/>
                    </div>

                    <div className="promoted-video-synopsis">{recommendedProgram?.description}</div>

                    <div className="promoted-video-actions">
                        <button className="pv-play-button">
                            <span>Play</span>
                        </button>
                        <button className="pv-trailer-countdown-button">
                            <span>Trailer in 6</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* credits pip card */}
            <div className="credits-pip-card">
                <div className="post-play-rating-wrapper">
                    <div className="post-play-rating-container">
                        <div className="post-play-rating">
                            <span className="post-play-title">{recommendedProgram?.title}</span>
                            <div className="post-play-thumbs-wrapper">
                                <div className="post-play-thumbs-container">
                                    <button className="post-play-thumbs-button">
                                        <img src={OutlineLikeIcon} alt="like" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PostPlayView