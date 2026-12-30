import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useMatch } from 'react-router-dom';
import '../../../assets/stylesheets/watch.scss';
import findProgram from "../../utils/search/find_program";
import { selectAllPrograms } from "../../features/entities/programs_slice";
import PausedIdleOverlay from "./overlays/paused_idle_overlay.jsx";
import RatingAdvisory from "./rating_advisory.jsx";
import { useRatingAdvisory } from "../../hooks/watch/useRatingAdvisory.js";
import BezelIndicator from "./overlays/bezel_indicator.jsx";
import InteractiveStage from "./interactive_stage.jsx";
import { useVideoPlayer } from "../../hooks/watch/useVideoPlayer.js";
import VolumePopover from "./volume_popover.jsx";

const VideoPlayer = ({
    canPlay = true,
    isPostPlayActive = false,
    isHidden = false,
    onVideoReady,
    onRemainingTimeChange,
    onRestoreFromMinimized,
}) => {
    const programs = useSelector(selectAllPrograms);
    const watchMatch = useMatch('/watch/:programId');
    const programId = watchMatch?.params?.programId;

    const [areControlsDisabled, setAreControlsDisabled] = useState(isPostPlayActive);

    const program = useMemo(() => {
        if (!programId || Object.keys(programs || {}).length === 0) return null;
        return findProgram(Number(programId), programs);
    }, [programs, programId]);

    const { refs, videoEvents, playback, timeline, audio, stage, overlays } = useVideoPlayer({
        canPlay,
        isPostPlayActive: areControlsDisabled || isHidden,
    });

    const isRatingAdvisoryVisible = useRatingAdvisory({
        isCursorIdle: overlays.isCursorIdle,
        isPausedIdle: overlays.isPausedIdle,
    });

    useEffect(() => {
        if (isPostPlayActive) {
            setAreControlsDisabled(true);
            audio.muteVideo();
            return;
        }

        const fallbackTimer = setTimeout(() => {
            setAreControlsDisabled(false);
        }, 550);

        return () => clearTimeout(fallbackTimer);
    }, [isPostPlayActive, audio.muteVideo]);

    useEffect(() => {
        if (isHidden && refs.videoRef.current && !refs.videoRef.current.paused) {
            refs.videoRef.current.pause();
        }
    }, [isHidden, refs.videoRef]);

    const handlePlayerTransitionEnd = (e) => {
        if (
            e.target === refs.playerViewRef.current &&
            !isPostPlayActive &&
            (e.propertyName === 'width' || e.propertyName === 'height')
        ) {
            setAreControlsDisabled(false);
        }
    };

    const handleVideoCanPlay = () => {
        onVideoReady?.();
        playback.startPlayback();
    };

    const handleTimeUpdate = (e) => {
        videoEvents.handleTimeUpdate(e);
        const { duration, currentTime } = e.currentTarget;
        if (Number.isFinite(duration) && duration > 0) {
            onRemainingTimeChange?.(duration - currentTime);
        }
    };

    const handleCanvasClick = () => {
        if (isHidden) return;

        if (isPostPlayActive) {
            onRestoreFromMinimized?.();
            return;
        }

        if (!areControlsDisabled) {
            overlays.onStageClick?.();
        }
    };

    return (
        <div
            ref={refs.playerViewRef}
            onTransitionEnd={handlePlayerTransitionEnd}
            className={`video-player-view ${!areControlsDisabled && overlays.isCursorIdle ? 'is-cursor-idle' : ''
                } ${isPostPlayActive ? 'is-minimized' : ''} ${!canPlay ? 'is-preroll' : ''} ${isHidden ? 'is-hidden' : ''
                }`}
        >
            <div className="video-player-container">
                <div
                    className="video-canvas"
                    onClick={handleCanvasClick}
                >
                    <div className="video-container">
                        <video
                            ref={refs.videoRef}
                            src={program?.clip || undefined}
                            muted
                            preload="auto"
                            onLoadedMetadata={videoEvents.handleLoadedMetadata}
                            onCanPlay={handleVideoCanPlay}
                            onTimeUpdate={handleTimeUpdate}
                        />
                    </div>
                </div>

                {!areControlsDisabled && !overlays.isCursorIdle && (
                    <InteractiveStage
                        playback={playback}
                        timeline={timeline}
                        audio={audio}
                        stage={stage}
                        program={program}
                    />
                )}

                {!areControlsDisabled && isRatingAdvisoryVisible && program && (
                    <RatingAdvisory programRating={program.rating} />
                )}
            </div>

            {!areControlsDisabled && overlays.isPausedIdle && (
                <PausedIdleOverlay program={program} />
            )}

            {!areControlsDisabled && overlays.bezelData && (
                <BezelIndicator
                    key={overlays.bezelData.id}
                    action={overlays.bezelData.action}
                    zone={overlays.bezelData.zone}
                />
            )}

            {!areControlsDisabled && overlays.isVolumePopoverOpen && (
                <VolumePopover audio={audio} />
            )}
        </div>
    );
};

export default VideoPlayer;
