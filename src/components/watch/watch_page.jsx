import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import VideoPlayer from "./video_player";
import '../../../assets/stylesheets/watch.scss';
import AppDataOrchestrator from "../browse/components/app_data_orchestrator";
import { useNavigate, useParams } from "react-router-dom";
import findProgram from "../../utils/search/find_program";
import getRandomProgram from "../../utils/recommendations/get_random_program";
import AnimeflixPreroll from "../../../assets/animations/AnimeflixPreroll";
import { useDispatch, useSelector } from "react-redux";
import { selectAllPrograms } from "../../features/entities/programs_slice";
import { selectIsMediaOverlayOpen } from "../../features/ui/media_overlay_slice";
import { useMediaOverlay } from "../../features/ui/useMediaOverlay";
import { unlockScreenView } from "../../utils/dom/screen_lock";
import { scrollReset } from "../../features/ui/scroll_slice";
import PostPlayView from "./PostPlayView";

const WatchPage = () => {
    const isMediaOverlayOpen = useSelector(selectIsMediaOverlayOpen);
    const { closeOverlay } = useMediaOverlay();
    const dispatch = useDispatch();

    const { programId } = useParams();
    const navigate = useNavigate();
    const programs = useSelector(selectAllPrograms);

    const [hasFinishedFetch, setHasFinishedFetch] = useState(
        () => Object.keys(programs || {}).length > 0
    );
    const [isVideoReady, setIsVideoReady] = useState(false);
    const [showPreroll, setShowPreroll] = useState(true);

    const [recommendedProgram, setRecommendedProgram] = useState(null);
    const [isPostPlayActive, setIsPostPlayActive] = useState(false);
    const [hasDismissedPostPlay, setHasDismissedPostPlay] = useState(false);
    const [initialTrailerCountdown, setInitialTrailerCountdown] = useState(15);
    const [hasTrailerStarted, setHasTrailerStarted] = useState(false);

    const hasPreparedPostPlayRef = useRef(false);
    const prevRemainingRef = useRef(null);

    useEffect(() => {
        if (isMediaOverlayOpen) {
            closeOverlay();
            unlockScreenView();
            dispatch(scrollReset());
        }
    }, []);

    useLayoutEffect(() => {
        const prevHtmlOverflow = document.documentElement.style.overflow;
        const prevBodyOverflow = document.body.style.overflow;

        document.documentElement.style.overflow = "hidden";
        document.body.style.overflow = "hidden";
        window.scrollTo(0, 0);

        return () => {
            document.documentElement.style.overflow = prevHtmlOverflow;
            document.body.style.overflow = prevBodyOverflow;
        };
    }, []);

    useEffect(() => {
        setIsVideoReady(false);
        setShowPreroll(true);
        setRecommendedProgram(null);
        setIsPostPlayActive(false);
        setHasDismissedPostPlay(false);
        setInitialTrailerCountdown(15);
        setHasTrailerStarted(false);
        hasPreparedPostPlayRef.current = false;
        prevRemainingRef.current = null;
    }, [programId]);

    const program = useMemo(() => {
        if (!programId || Object.keys(programs || {}).length === 0) return null;
        return findProgram(Number(programId), programs);
    }, [programs, programId]);

    useEffect(() => {
        if (hasFinishedFetch && !program) {
            navigate("/browse", { replace: true });
        }
    }, [hasFinishedFetch, program, navigate]);

    const handleRemainingTimeChange = useCallback(
        (remainingSeconds) => {
            if (!isVideoReady || hasTrailerStarted) return;

            const prevRemaining = prevRemainingRef.current;
            prevRemainingRef.current = remainingSeconds;

            if (remainingSeconds <= 30 && !hasPreparedPostPlayRef.current) {
                hasPreparedPostPlayRef.current = true;
                const nextProgram = getRandomProgram(programs, programId);
                setRecommendedProgram(nextProgram ?? null);
            }

            if (remainingSeconds <= 15) {
                const didUserScrub =
                    prevRemaining !== null && Math.abs(prevRemaining - remainingSeconds) > 1.5;

                if (!hasDismissedPostPlay && (!isPostPlayActive || didUserScrub)) {
                    const clampedSeconds = Math.max(6, Math.min(15, Math.round(remainingSeconds)));
                    setInitialTrailerCountdown(clampedSeconds);
                    setIsPostPlayActive(true);
                }
            } else {
                setIsPostPlayActive(false);
                setHasDismissedPostPlay(false);
            }
        },
        [isVideoReady, hasTrailerStarted, programs, programId, hasDismissedPostPlay, isPostPlayActive]
    );

    const handleRestorePlayer = useCallback(() => {
        setIsPostPlayActive(false);
        setHasDismissedPostPlay(true);
    }, []);

    return (
        <>
            <AppDataOrchestrator onProgramsLoaded={() => setHasFinishedFetch(true)} />

            {showPreroll && (
                <AnimeflixPreroll
                    isReady={Boolean(program) && isVideoReady}
                    onComplete={() => setShowPreroll(false)}
                />
            )}

            <div className="watch-page">
                {isPostPlayActive && (
                    <PostPlayView
                        watchedProgram={program}
                        recommendedProgram={recommendedProgram}
                        initialCountdown={initialTrailerCountdown}
                        hasTrailerStarted={hasTrailerStarted}
                        onTrailerStart={() => setHasTrailerStarted(true)}
                    />
                )}

                <VideoPlayer
                    canPlay={!showPreroll}
                    isPostPlayActive={isPostPlayActive}
                    isHidden={hasTrailerStarted}
                    onVideoReady={() => setIsVideoReady(true)}
                    onRemainingTimeChange={handleRemainingTimeChange}
                    onRestoreFromMinimized={handleRestorePlayer}
                />
            </div>
        </>
    );
};

export default WatchPage;