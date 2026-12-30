import React from "react";
import '../../../../assets/stylesheets/watch.scss'
import { formatRuntime } from "../../../utils/ui/format_media_time";

const PausedIdleOverlay = ({ program }) => {
    return (
        <div className="paused-idle-overlay-container">
            <div className="paused-idle-overlay">
                <span className="paused-overlay-eyebrow">You're watching</span>
                <h2 className="paused-overlay-title">{program.title}</h2>
                <h3 className="paused-overlay-metadata">
                    <span>{program.yr}</span>
                    <span>{program.rating}</span>
                    <span>{program.program_type === 'TvShow' ? '24 minutes' : formatRuntime(program.runtime)}</span>
                </h3>
                <p className="paused-overlay-description">{program.description}</p>
                <span className="paused-overlay-indicator">Paused</span>
            </div>
        </div>
    )
}

export default PausedIdleOverlay