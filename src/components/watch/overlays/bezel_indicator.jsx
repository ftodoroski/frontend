import React from "react";
import PlayIcon from '../../../../assets/images/watch/vp_play_button_icon.svg'
import PauseIcon from '../../../../assets/images/watch/vp_pause_button_icon.svg'
import Back10Icon from '../../../../assets/images/watch/vp_back_10_button_icon.svg'
import Forward10Icon from '../../../../assets/images/watch/vp_forward_10_button_icon.svg'


const BezelIndicator = ({ action, zone }) => {
    const actionIcons = {
        'play': PlayIcon,
        'pause': PauseIcon,
        'back_10': Back10Icon,
        'forward_10': Forward10Icon 
    }

    return (
        <div className={`bezel-indicator ${zone}`}>
            <div className="bezel-indicator-background"></div>
            <div className="bezel-indicator-icon-container">
                <img
                    className="bezel-indicator-icon"
                    src={actionIcons[action]} 
                    alt={action} 
                />
            </div>
        </div>
    )
}

export default BezelIndicator