import React from "react";
import '../../../assets/stylesheets/watch.scss'

const RatingAdvisory = ({ programRating }) => {
    return (
        <div className="vp-rating-advisory-container">
            <div className="vp-aspect-wrapper">
                <div className="vp-aspect-container">
                    <div className="vp-aspect-inner"></div>
                    <div className="advisory-container">
                        <div className="advisory-background"></div>
                    </div>
                    <div className="advisory-container">
                        <div className="advisory">
                            <div className="advisory-bar"></div>
                            <div className="advisory-content">
                                <h2 className="advisory-header">{programRating}</h2>
                                <p className="advisory-body">for mature audiences; contains suspenseful sequences and thematic elements</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default RatingAdvisory

// sequences of intense action