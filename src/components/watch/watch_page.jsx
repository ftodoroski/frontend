import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import VideoPlayer from "./video_player";
import '../../../assets/stylesheets/watch.scss'
import AppDataOrchestrator from "../browse/components/app_data_orchestrator";
import { useNavigate, useParams } from "react-router-dom";
import findProgram from "../../util/search/find_program";
import AnimeflixPreroll from "../../../assets/animations/AnimeflixPreroll";
import { useSelector } from "react-redux";
import { selectAllPrograms } from "../../features/entities/programs_slice";


const WatchPage = () => {
    const { programId } = useParams();
    const navigate = useNavigate();
    const programs = useSelector(selectAllPrograms);

    const [hasFinishedFetch, setHasFinishedFetch] = useState(
        () => Object.keys(programs || {}).length > 0
    );
    const [isVideoReady, setIsVideoReady] = useState(false);
    const [showPreroll, setShowPreroll] = useState(true);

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
        // Reset video readiness if programId changes
        setIsVideoReady(false);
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

    return (
        <>
            <AppDataOrchestrator onProgramsLoaded={() => setHasFinishedFetch(true)}/>

            {showPreroll && (
                <AnimeflixPreroll
                    isReady={Boolean(program) && isVideoReady}
                    onComplete={() => setShowPreroll(false)}
                />
            )}

            <div className="watch-page">
                <VideoPlayer
                    canPlay={!showPreroll}
                    onVideoReady={() => setIsVideoReady(true)}
                />
            </div>
        </>
    );
};

export default WatchPage;