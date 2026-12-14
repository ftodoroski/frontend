import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useMatch } from 'react-router-dom';
import '../../../assets/stylesheets/watch.scss'
import findProgram from "../../util/search/find_program";
import { selectAllPrograms } from "../../features/entities/programs_slice";
import PausedIdleOverlay from "./overlays/paused_idle_overlay.jsx";
import RatingAdvisory from "./rating_advisory.jsx";
import { useRatingAdvisory } from "../../hooks/watch/useRatingAdvisory.js";
import BezelIndicator from "./overlays/bezel_indicator.jsx";
import InteractiveStage from "./interactive_stage.jsx";
import { useVideoPlayer } from "../../hooks/watch/useVideoPlayer.js";
import VolumePopover from "./volume_popover.jsx";


const VideoPlayer = ({ canPlay = true, onVideoReady }) => {
    const programs = useSelector(selectAllPrograms);
    const watchMatch = useMatch('/watch/:programId');
    const programId = watchMatch?.params?.programId;

    const program = useMemo(() => {
        if (!programId || Object.keys(programs).length === 0) return null;
        return findProgram(Number(programId), programs);
    }, [programs, programId]);

    const { refs, videoEvents, playback, timeline, audio, stage, overlays } = useVideoPlayer({ canPlay })

    const isRatingAdvisoryVisible = useRatingAdvisory({
        isCursorIdle: overlays.isCursorIdle,
        isPausedIdle: overlays.isPausedIdle,
    });

    const handleVideoCanPlay = () => {
        onVideoReady?.();
        playback.startPlayback();
    };

    return (
        <div
            ref={refs.playerViewRef}
            className={`video-player-view ${overlays.isCursorIdle ? 'is-cursor-idle' : ''}`}
        >
            <div className="video-player-container">
                <div className="video-canvas" onClick={overlays.onStageClick}>
                    <div className="video-container">
                        <video
                            ref={refs.videoRef}
                            src={program?.clip || undefined}
                            muted
                            preload="auto"
                            onLoadedMetadata={videoEvents.handleLoadedMetadata}
                            onCanPlay={handleVideoCanPlay}
                            onTimeUpdate={videoEvents.handleTimeUpdate}
                        />
                    </div>
                </div>

                {!overlays.isCursorIdle && (
                    <InteractiveStage
                        playback={playback}
                        timeline={timeline}
                        audio={audio}
                        stage={stage}
                        program={program}
                    />
                )}

                {isRatingAdvisoryVisible && program && (
                    <RatingAdvisory programRating={program.rating} />
                )}
            </div>

            {overlays.isPausedIdle && <PausedIdleOverlay program={program} />}

            {overlays.bezelData && (
                <BezelIndicator
                    key={overlays.bezelData.id}
                    action={overlays.bezelData.action}
                    zone={overlays.bezelData.zone}
                />
            )}

            {overlays.isVolumePopoverOpen && <VolumePopover audio={audio} />}
        </div>
    );
};

export default VideoPlayer;