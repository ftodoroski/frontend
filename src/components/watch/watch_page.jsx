import React from "react";
import VideoPlayer from "./video_player";
import '../../../assets/stylesheets/watch.scss'
import BrowseDataOrchestrator from "../browse/components/browse_data_orchestrator";


const WatchPage = () => {
    return (
        <>
            {/* Rename this because it reusable across other components */}
            <BrowseDataOrchestrator />

            <div className="watch-page">
                <VideoPlayer />
            </div>
        </>
    )
}


export default WatchPage