import React, { useEffect, useState } from "react";
import '../../../assets/stylesheets/overlays.scss';
import Billboard from "./details_modal/billboard";
import CloseIcon from '../../../assets/images/browse_icons/close_icon.svg';
import DetailsContent from "./details_modal/details_content";
import { useEntityFocus } from "../../hooks/useEntityFocus";
import { useSelector } from "react-redux";
import { selectScrollY } from "../../features/ui/scroll_slice";
import { useLocation, useSearchParams } from "react-router-dom";
import { selectCardAnchor } from "../../features/ui/media_overlay_slice";

const DetailsModal = () => {
    const location = useLocation();
    const [searchParams] = useSearchParams();

    const { closeDetailsView } = useEntityFocus();

    const scrollY = useSelector(selectScrollY);
    const anchorCard = useSelector(selectCardAnchor);

    const isDeepLink = location.pathname.includes("/title/");

    // Freeze standalone status on mount so closeOverlay() clearing anchorCard never flips it during exit
    const [isStandalone] = useState(() => {
        return isDeepLink || (!anchorCard && searchParams.has('jbv'));
    });

    const [showState, setShowState] = useState(isDeepLink);

    useEffect(() => {
        if (isDeepLink) return;

        const rafId = requestAnimationFrame(() => {
            setShowState(true);
        });
        return () => cancelAnimationFrame(rafId);
    }, [isDeepLink]);

    const handleClose = () => {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete('jbv');
        const remainingQuery = nextParams.toString();
        const returnPath = isDeepLink
            ? '/browse'
            : `${location.pathname}${remainingQuery ? `?${remainingQuery}` : ''}`;

        closeDetailsView({ targetPath: returnPath, scrollY, isDeepLink });
    };

    const modalStyle = {
        transformOrigin: '50% 0%',
        opacity: !showState ? 0 : 1,
        pointerEvents: 'auto',
        willChange: 'opacity',
    };

    return (
        <div
            className={`details-modal-container ${isStandalone ? 'is-standalone' : ''}`}
            style={modalStyle}
        >
            <Billboard />

            <div
                className="details-modal-close-container"
                title="close"
                onClick={handleClose}
            >
                <img src={CloseIcon} alt="Close modal" />
            </div>

            <DetailsContent />
        </div>
    );
};

export default DetailsModal;
