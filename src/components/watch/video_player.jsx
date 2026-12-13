import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import '../../../assets/stylesheets/watch.scss'
import { useMatch } from "react-router-dom";
import findProgram from "../../util/search/find_program";
import { selectAllPrograms } from "../../features/entities/programs_slice";
import PausedIdleOverlay from "./overlays/paused_idle_overlay.jsx";
import RatingAdvisory from "./rating_advisory.jsx";
import { useRatingAdvisory } from "../../hooks/useRatingAdvisory.js";
import BezelIndicator from "./overlays/bezel_indicator.jsx";
import InteractiveStage from "./interactive_stage.jsx";
import { useVideoPlayer } from "../../hooks/useVideoPlayer.js";
import VolumePopover from "./volume_popover.jsx";

const VideoPlayer = () => {
    const programs = useSelector(selectAllPrograms)
    
    const watchMatch = useMatch('/watch/:programId');
    const programId = watchMatch?.params?.programId
    
    const [program, setProgram] = useState(null)

    const {
        videoRef,
        playerViewRef, 
        isCursorIdle, 
        isPausedIdle,
        handleStageClick,
        togglePlay,
        handleLoadedMetadata,
        handleTimeUpdate,
        bezelData,
        isPlaying,
        skipBy,
        progressBarTrackerRef,
        progressPercent,
        hoverDistance,
        handleTimelineMouseDown,
        handleTimelineMouseMove,
        handleTimelineMouseLeave,
        isFullscreen,
        toggleFullscreen,
        isFlagged,
        setIsFlagged,
        handleBackButtonClick,
        hoverTime,
        timeRemaining,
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
        volumePopoverRef,
        volumePopoverPos,
    } = useVideoPlayer()
    
    const isRatingAdvisoryVisible = useRatingAdvisory({ isCursorIdle, isPausedIdle });

    useEffect(() => {
        if (Object.keys(programs).length === 0) return;

        setProgram(findProgram(Number(programId), programs))
        console.log(findProgram(Number(programId), programs))

    }, [programs, programId])

    const playback = {
        isPlaying,
        togglePlay,
        skipBy,
    }

    const timeline = {
        hoverTime,
        timeRemaining,
        progressBarTrackerRef,
        progressPercent,
        hoverDistance,
        handleTimelineMouseDown,
        handleTimelineMouseMove,
        handleTimelineMouseLeave,
    }

    const stage = {
        isFullscreen,
        toggleFullscreen,
        isFlagged,
        setIsFlagged,
        handleBackButtonClick,
    }

    const audio = {
        volumeSliderRef,
        volume,
        isVolumeHovered,
        setIsVolumeHovered,
        isMuted,
        isVolumeScrubbing,
        toggleMute,
        handleVolumeMouseDown,
        handleVolumeMouseEnter,
        handleVolumeMouseLeave,
        volumeButtonRef,
        volumePopoverRef,
        volumePopoverPos,
        effectiveVolumePercent,
    };

    return (
        <div 
            ref={playerViewRef}
            className={`video-player-view ${isCursorIdle ? "is-cursor-idle" : ""}`}
        >
            <div className="video-player-container">
                <div className="video-canvas" onClick={() => handleStageClick(togglePlay)}>
                    <div className="video-container">
                        <video
                            ref={videoRef}
                            src={program?.clip || undefined}
                            autoPlay
                            muted
                            onLoadedMetadata={handleLoadedMetadata}
                            onTimeUpdate={handleTimeUpdate}
                        ></video>
                    </div>
                </div>

                {!isCursorIdle && <InteractiveStage
                    playback={playback}
                    timeline={timeline}
                    audio={audio}
                    stage={stage}
                    program={program}
                />}

                {isRatingAdvisoryVisible && program && (
                    <RatingAdvisory programRating={program.rating} />
                )}
            </div>

            {isPausedIdle && <PausedIdleOverlay program={program}/>}

            {bezelData && (
                <BezelIndicator
                    key={bezelData.id}
                    action={bezelData.action}
                    zone={bezelData.zone}
                />
            )}

            {showVolumePopover && <VolumePopover audio={audio} />}
        </div>
    )
}

export default VideoPlayer