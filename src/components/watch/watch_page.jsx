import React, { useCallback, useEffect, useState } from "react";
import VideoPlayer from "./video_player";
import '../../../assets/stylesheets/watch.scss'
import BrowseDataOrchestrator from "../browse/components/browse_data_orchestrator";
import { useNavigate, useParams } from "react-router-dom";
import findProgram from "../../util/search/find_program";


const WatchPage = () => {
    const { programId } = useParams();
    const navigate = useNavigate();
    const [isValidProgram, setIsValidProgram] = useState(false);

    const handleProgramsLoaded = useCallback((programsData) => {
        const exists = Array.isArray(programsData)
            ? findProgram(Number(programId), programsData)
            : Boolean(programsData?.[id]);

        if (!exists) {
            navigate('/browse', { replace: true });
        } else {
            setIsValidProgram(true);
        }
        
    }, [programId, navigate]);


    return (
        <>
            {/* Rename this because it reusable across other components */}
            <BrowseDataOrchestrator onProgramsLoaded={handleProgramsLoaded} />

            <div className="watch-page">
                <VideoPlayer />
            </div>
        </>
    )
}


export default WatchPage