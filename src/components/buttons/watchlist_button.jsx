import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import plusIcon from '../../../assets/images/browse_icons/plus_icon.svg';
import checkmarkIcon from '../../../assets/images/browse_icons/checkmark_icon.svg';
import { useTooltipOverlay } from "../../features/ui/useTooltipOverlay";
import { useMediaOverlay } from "../../features/ui/useMediaOverlay";
import { selectWatchlist } from "../../features/entities/watchlist_slice";
import { selectCurrentProfile } from "../../features/auth/auth_slice";
import { selectMediaOverlay, selectModalType } from "../../features/ui/media_overlay_slice";
import { addProgramToWatchlist, deleteProgramFromWatchlist } from "../../utils/watchlist_api_util";
import { watchlistLimitReached } from "../../features/errors/watchlist_errors_slice";
import '../../../assets/stylesheets/overlays.scss';

const MAX_WATCHLIST_ITEMS = 20;

const WatchlistButton = ({ programId: propProgramId, ignoreMouseLeaveUntilRef }) => {
    const dispatch = useDispatch();
    const location = useLocation();
    const { openTooltip, closeTooltip } = useTooltipOverlay();
    const { closeOverlay } = useMediaOverlay();

    const watchlist = useSelector(selectWatchlist);
    const currentProfile = useSelector(selectCurrentProfile);
    const mediaOverlay = useSelector(selectMediaOverlay);
    const modalType = useSelector(selectModalType);

    const activeProgramId = propProgramId ?? mediaOverlay?.targetProgram?.id;

    const existingEntry = watchlist.find(
        (item) => (item.program_id ?? item.id) === activeProgramId
    );
    const inWatchlist = Boolean(existingEntry);

    useEffect(() => {
        return () => {
            closeTooltip();
        };
    }, []);

    const toggleWatchlist = (e) => {
        e.stopPropagation();
        closeTooltip();

        if (!activeProgramId || !currentProfile?.id) return;

        const isFromWatchlistRow = Boolean(
            mediaOverlay?.targetElement?.closest?.('[data-row-genre="Watchlist"]')
        );
        const shouldClosePreviewOnRemove =
            modalType === 'preview' &&
            (location.pathname === '/watchlist' || isFromWatchlistRow);

        if (modalType === 'preview' && !shouldClosePreviewOnRemove && ignoreMouseLeaveUntilRef) {
            ignoreMouseLeaveUntilRef.current = Date.now() + 400;
        }

        if (inWatchlist) {
            dispatch(deleteProgramFromWatchlist(existingEntry.id));

            if (shouldClosePreviewOnRemove) {
                closeOverlay();
            }
            return;
        }

        if (watchlist.length >= MAX_WATCHLIST_ITEMS) {
            dispatch(watchlistLimitReached());
            return;
        }

        dispatch(
            addProgramToWatchlist({
                program_id: activeProgramId,
                profile_id: currentProfile.id,
            })
        );
    };

    return (
        <div>
            <button
                className={`controls-button-base secondary-button ${!inWatchlist ? 'add-to-my-list' : 'remove-from-my-list'}`}
                onClick={toggleWatchlist}
                onMouseEnter={(e) => {
                    openTooltip(e, inWatchlist ? 'Remove from My List' : 'Add to My List');
                }}
                onMouseLeave={closeTooltip}
            >
                <img
                    src={!inWatchlist ? plusIcon : checkmarkIcon}
                    alt={!inWatchlist ? "Add to My List" : "Remove from My List"}
                />
            </button>
        </div>
    );
};

export default WatchlistButton;
