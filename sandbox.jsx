import { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useMatch } from 'react-router-dom';

const VideoPlayer = () => {
    const programs = useSelector(selectAllPrograms);
    const watchMatch = useMatch('/watch/:programId');
    const programId = watchMatch?.params?.programId;

    const [program, setProgram] = useState(null);

    // 
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    // 
    const videoRef = useRef(null);
    const progressBarRef = useRef(null);

    useEffect(() => {
        if (Object.keys(programs).length === 0) return;
        setProgram(findProgram(Number(programId), programs));
    }, [programs, programId]);

    // 
    const handleTimeUpdate = () => {
        if (videoRef.current) {
            setCurrentTime(videoRef.current.currentTime);
        }
    };

    // 
    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            setDuration(videoRef.current.duration);
        }
    };

    // 
    const handleSeek = (e) => {
        const bar = progressBarRef.current;
        const video = videoRef.current;
        if (!bar || !video || !duration) return;

        const rect = bar.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const percentage = Math.max(0, Math.min(1, clickX / rect.width));

        video.currentTime = percentage * duration;
        setCurrentTime(video.currentTime);
    };

    // 
    const progressPercent = duration ? (currentTime / duration) * 100 : 0;

    return (
        <div className="video-player-view">
            <div className="video-player-container">
                <div className="video-canvas">
                    <div className="video-container">
                        {/*  */}
                        <video
                            ref={videoRef}
                            src={`${program?.clip}`}
                            autoPlay
                            muted
                            onTimeUpdate={handleTimeUpdate}
                            onLoadedMetadata={handleLoadedMetadata}
                        ></video>
                    </div>
                </div>

                {/*  */}
                <div className="interactive-stage">
                    <div className="vp-utility-bar-wrapper">
                        {/* ... your existing utility bar code ... */}
                    </div>

                    {/*  */}
                    {/* player-controls */}
                    <div className="vp-controls-wrapper">
                        <div className="vp-controls-container">

                            {/* 2-Layer Netflix Progress Bar */}
                            <div
                                className="progress-bar-container"
                                ref={progressBarRef}
                                onClick={handleSeek}
                            >
                                {/* Layer 1: Base unplayed track */}
                                <div className="progress-track">
                                    {/* Layer 2: Red watched progress bar + thumb */}
                                    <div
                                        className="progress-played"
                                        style={{ width: `${progressPercent}%` }}
                                    >
                                        <span className="progress-scrubber" />
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>

                <div className="rating-advisory-container"></div>
            </div>
        </div>
    );
};

export default VideoPlayer;