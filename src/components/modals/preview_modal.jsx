import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { selectCardAnchor } from "../../features/ui/media_overlay_slice";
import { useMediaOverlay } from "../../features/ui/useMediaOverlay";
import computePreviewPosition from "../../utils/layout/compute_preview_position";
import '../../../assets/stylesheets/overlays.scss';
import PlayerContainer from "./preview_modal/player_container";
import InfoContainer from "./preview_modal/info_container";

const PreviewModal = () => {
    const cardAnchor = useSelector(selectCardAnchor);
    const { closeOverlay } = useMediaOverlay();

    const { top, left, alignment } = computePreviewPosition(cardAnchor);
    const [showState, setShowState] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    const containerRef = useRef(null);
    const ignoreMouseLeaveUntilRef = useRef(0);

    const getTransformOriginX = { center: 50, left: 0, right: 100 };

    useEffect(() => {
        const rafId = requestAnimationFrame(() => {
            setShowState(true);
        });
        return () => cancelAnimationFrame(rafId);
    }, []);

    const modalStyle = {
        position: 'absolute',
        top: top,
        left: left,
        opacity: !showState ? 0 : 1,
        borderRadius: '0.375rem',
        backgroundColor: 'transparent',
        boxShadow: 'rgba(0, 0, 0, 0.75) 0 0.1875rem 0.625rem',
        width: cardAnchor.width * 1.45,
        color: '#fff',
        transform: !showState
            ? `scale(${cardAnchor.width / (cardAnchor.width * 1.45)})`
            : 'scale(1)',
        transition: 'opacity 117ms linear, transform 117ms linear',
        transformOrigin: `${getTransformOriginX[alignment]}% 50%`,
        willChange: 'transform',
        overflow: 'hidden',
    };

    const handleMouseLeave = () => {
        if (document.documentElement.classList.contains('watch-transition-active')) {
            return;
        }
        if (Date.now() < ignoreMouseLeaveUntilRef.current) {
            return;
        }

        setIsClosing(true);
        setShowState(false);
    };

    const handleTransitionEnd = () => {
        if (isClosing) closeOverlay();
    };

    return (
        <div
            ref={containerRef}
            className="preview-modal-container"
            style={modalStyle}
            onMouseLeave={handleMouseLeave}
            onTransitionEnd={handleTransitionEnd}
        >
            <PlayerContainer />
            <InfoContainer
                parentRef={containerRef}
                ignoreMouseLeaveUntilRef={ignoreMouseLeaveUntilRef}
            />
        </div>
    );
};

export default PreviewModal;
