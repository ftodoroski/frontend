import React from "react";
import '../../../assets/stylesheets/watch.scss'


const VolumePopover = ({ audio }) => {
    const {
        sliderRef,
        popoverRef,
        effectivePercent,
        popoverPos,
        onMouseDown,
        onMouseEnter,
        onMouseLeave,
    } = audio;

    const topOffset = 100 - effectivePercent;

    return (
        <div
            ref={popoverRef}
            className="volume-popover-wrapper"
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            style={{
                top: `${popoverPos.top}px`,
                left: `${popoverPos.left}px`,
            }}
        >
            <div className="volume-popover-layer-1">
                <div className="volume-popover-layer-2">
                    <div className="volume-popover-container">
                        <div
                            className="volume-popover"
                            ref={sliderRef}
                            onMouseDown={onMouseDown}
                        >
                            <div
                                className="scrubber-rail-filled"
                                style={{
                                    height: `${effectivePercent}%`,
                                    top: `${topOffset}%`,
                                }}
                            />
                            <div
                                className="scrubber-knob"
                                style={{
                                    top: `calc(${topOffset}% - 11.25px)`,
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VolumePopover;