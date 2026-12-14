import React, { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import { selectTargetProgram, selectCardAnchor } from "../../../features/ui/media_overlay_slice";
import "../../../../assets/stylesheets/overlays.scss"
import muteVolumeIcon from '../../../../assets/images/browse_icons/mute_volume_icon.svg'
import volumeIcon from '../../../../assets/images/browse_icons/volume_icon.svg'
import { usePlayProgram } from "../../../hooks/usePlayProgram";


const PlayerContainer = () => {
    const program = useSelector(selectTargetProgram)
    const cardAnchor = useSelector(selectCardAnchor)

    const { playProgram } = usePlayProgram()

    const [isClipReadyToPlay, setIsClipReadyToPlay] = useState(false)
    const [isMuted, setIsMuted] = useState(true)
    const [playerSectionHidden, setPlayerSectionHidden] = useState(false);

    const videoRef = useRef(null);
    const playerSectionTimer = useRef(null)
    
    useEffect(() => {
        playerSectionTimer.current = setTimeout(() => {
            setPlayerSectionHidden(true)
            
        }, 6000)

        return () => {
            if (playerSectionTimer.current) {
                clearTimeout(playerSectionTimer.current);
            }
        };
    }, [])

    useEffect(() => {
        setIsClipReadyToPlay(false);

        const delayTimer = setTimeout(() => {    
            setIsClipReadyToPlay(true)

            if (videoRef.current) {
                videoRef.current.play().catch(error => {
                    console.log("Autoplay failed or was blocked:", error);
                });
            }
            
        }, 500)

        return () => {
            clearTimeout(delayTimer)

            if (videoRef.current) {
                videoRef.current.pause();
            }
        }
    }, [])
    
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
                style={{width: "35%", opacity: 1}}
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
        setIsClipReadyToPlay(false)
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
            onEnded={handleThumbclipEnded}
        ></video>
    )

    const handleMouseMove = () => {
        if (playerSectionTimer.current) {
            clearTimeout(playerSectionTimer.current)
        }

        setPlayerSectionHidden(false)

        playerSectionTimer.current = setTimeout(() => {
            setPlayerSectionHidden(true)
        }, 3500)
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