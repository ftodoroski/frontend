export const formatRuntime = (programRuntime) => {
    const MINUTES_IN_HOUR = 60
    const isHourOrLess = programRuntime <= MINUTES_IN_HOUR
    const isFullHours = (programRuntime % MINUTES_IN_HOUR) === 0

    if (isHourOrLess) {
        return `${programRuntime}m`
        
    } else if (isFullHours) {
        const hours = programRuntime / MINUTES_IN_HOUR;

        return `${hours}h`
        
    } else {
        const hours = Math.trunc(programRuntime / MINUTES_IN_HOUR)
        const minutes = programRuntime % MINUTES_IN_HOUR

        return `${hours}h ${minutes}m`
    }
}


export const formatProgramLength = ({ runtime, type, seasons }) => {
    if (type === 'TvShow') {
        return `${seasons} ${seasons === 1 ? 'Season' : 'Seasons'}`;
    }

    if (type === 'Movie') {
        return formatRuntime(runtime);
    }

    return '';
};

export const formatTimeRemaining = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";

    const totalSeconds = Math.floor(seconds);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    const paddedSecs = String(secs).padStart(2, "0");

    if (hours > 0) {
        const paddedMins = String(minutes).padStart(2, "0");
        return `${hours}:${paddedMins}:${paddedSecs}`;
    }

    return `${minutes}:${paddedSecs}`;
};


