import React, { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import { selectTargetProgram, selectCardAnchor } from "../../../features/ui/media_overlay_slice";
import "../../../../assets/stylesheets/overlays.scss"
import muteVolumeIcon from '../../../../assets/images/browse_icons/mute_volume_icon.svg'
import volumeIcon from '../../../../assets/images/browse_icons/volume_icon.svg'
import { usePlayProgram } from "../../../hooks/usePlayProgram";

const INITIAL_REVEAL_DELAY_MS = 500;
const INITIAL_CONTROLS_HIDE_MS = 6000;
const HOVER_CONTROLS_HIDE_MS = 3500;

const PlayerContainer = () => {
    const program = useSelector(selectTargetProgram)
    const cardAnchor = useSelector(selectCardAnchor)

    const { playProgram } = usePlayProgram()

    const [isVideoLoaded, setIsVideoLoaded] = useState(false)
    const [hasDelayElapsed, setHasDelayElapsed] = useState(false)
    const [hasClipEnded, setHasClipEnded] = useState(false)
    const [isMuted, setIsMuted] = useState(true)
    const [playerSectionHidden, setPlayerSectionHidden] = useState(false);

    const videoRef = useRef(null);
    const playerSectionTimer = useRef(null)

    const isClipReadyToPlay = Boolean(program.thumbclip) && isVideoLoaded && hasDelayElapsed && !hasClipEnded;

    // 1. Initial 500ms entrance delay + handle already-cached videos
    useEffect(() => {
        setIsVideoLoaded(false);
        setHasDelayElapsed(false);
        setHasClipEnded(false);
        setPlayerSectionHidden(false);

        if (videoRef.current && videoRef.current.readyState >= 3) {
            setIsVideoLoaded(true);
        }

        const delayTimer = setTimeout(() => {
            setHasDelayElapsed(true);
        }, INITIAL_REVEAL_DELAY_MS);

        return () => {
            clearTimeout(delayTimer);
            if (videoRef.current) {
                videoRef.current.pause();
            }
        };
    }, [program.thumbclip]);

    // 2. Start video playback & 6s title-treatment hide timer ONLY once clip is ready
    useEffect(() => {
        if (!isClipReadyToPlay) return;

        if (videoRef.current) {
            videoRef.current.play().catch(error => {
                console.log("Autoplay failed or was blocked:", error);
            });
        }

        playerSectionTimer.current = setTimeout(() => {
            setPlayerSectionHidden(true);
        }, INITIAL_CONTROLS_HIDE_MS);

        return () => {
            if (playerSectionTimer.current) {
                clearTimeout(playerSectionTimer.current);
            }
        };
    }, [isClipReadyToPlay]);

    const handleVideoCanPlay = () => {
        setIsVideoLoaded(true);
    };

    const renderThumbnail = (
        <img
            src={program.thumbnail}
            alt={program.title}
            style={{ opacity: isClipReadyToPlay ? 0 : 1 }}
        />
    )

    const toggleSound = (e) => {
        e.stopPropagation();
        setIsMuted((prev) => {
            const nextMuted = !prev;
            if (videoRef.current) {
                videoRef.current.muted = nextMuted;
            }
            return nextMuted;
        });
    }

    const renderTitleTreatment = (
        <div
            className="title-treatment-container"
            style={{
                opacity: playerSectionHidden ? 0 : null,
                pointerEvents: playerSectionHidden ? 'none' : null,
                zIndex: isClipReadyToPlay && !playerSectionHidden ? 30 : 20
            }}
        >
            <img
                src={program.logo}
                alt={program.title}
                style={{ width: "35%", opacity: 1 }}
            />

            <div
                className="title-treatment-volume-toggle-container"
                style={{ pointerEvents: 'auto' }}
            >
                <button
                    type="button"
                    className="controls-button-base volume-toggle"
                    onClick={toggleSound}
                >
                    <img
                        src={isMuted ? muteVolumeIcon : volumeIcon}
                        alt="toggle volume"
                        className="title-treatment-volume-toggle"
                    />
                </button>
            </div>
        </div>
    )

    const handleThumbclipEnded = () => {
        setHasClipEnded(true)
        setPlayerSectionHidden(false)
    }

    const renderThumbclip = (
        <video
            ref={videoRef}
            src={`${program.thumbclip}`}
            width={(cardAnchor.width * 1.45)}
            height="220"
            preload="auto"
            muted={isMuted}
            playsInline
            onCanPlay={handleVideoCanPlay}
            onEnded={handleThumbclipEnded}
        ></video>
    )

    const handleMouseMove = () => {
        if (!isClipReadyToPlay) return;

        if (playerSectionTimer.current) {
            clearTimeout(playerSectionTimer.current)
        }

        setPlayerSectionHidden(false)

        playerSectionTimer.current = setTimeout(() => {
            setPlayerSectionHidden(true)
        }, HOVER_CONTROLS_HIDE_MS)
    }

    const handlePlayerContainerClick = (e) => {
        if (e.target.closest('button, a')) return;
        playProgram(program.id, e);
    };

    return (
        <div
            className="preview-modal-player-container"
            onClick={handlePlayerContainerClick}
            onMouseMove={handleMouseMove}
        >
            {renderThumbnail}
            {renderTitleTreatment}
            {renderThumbclip}
        </div>
    )
}

export default PlayerContainer
