import React from "react";
import '../../../assets/stylesheets/watch.scss'

const VolumePopover = ({ audio }) => {
    const { 
        volumeSliderRef, 
        handleVolumeMouseDown,
        effectiveVolumePercent,
        showVolumePopover,
        handleVolumeMouseEnter,
        handleVolumeMouseLeave,
        volumePopoverRef,
        volumePopoverPos,
    } = audio


    return (
        <div 
            ref={volumePopoverRef}
            className="volume-popover-wrapper"
            onMouseEnter={handleVolumeMouseEnter} 
            onMouseLeave={handleVolumeMouseLeave}
            style={{
                top: `${volumePopoverPos.top}px`,
                left: `${volumePopoverPos.left}px`,
            }}
        >
            <div className="volume-popover-layer-1">
                <div className="volume-popover-layer-2">
                    <div className="volume-popover-container">
                        <div 
                            className="volume-popover"
                            ref={volumeSliderRef}
                            onMouseDown={handleVolumeMouseDown}
                        >
                            <div 
                                className="scrubber-rail-filled"
                                style={{
                                    height: `${effectiveVolumePercent}%`,
                                    top: `${100 - effectiveVolumePercent}%`,
                                }}
                            ></div>
                            <div
                                className="scrubber-knob"
                                style={{
                                    top: `calc(${100 - effectiveVolumePercent}% - 11.25px)`,
                                }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default VolumePopover

