export const normalizeApiError = (error) => {
    if (!error) {
        return { status: null, message: 'An unexpected error occurred.', isGlobal: true };
    }

    // Network error / backend unreachable / timeout
    if (!error.response) {
        if (error.code === 'ECONNABORTED') {
            return {
                status: null,
                message: 'Request timed out. Please check your connection and try again.',
                isGlobal: true,
            };
        }
        return {
            status: null,
            message: 'Unable to reach the server. Please check your connection.',
            isGlobal: true,
        };
    }

    const { status, data } = error.response;
    const serverMessage =
        typeof data === 'string'
            ? data
            : data?.detail || data?.message || data?.error || null;

    if (status >= 500) {
        return {
            status,
            message: serverMessage || 'Server error. Please try again shortly.',
            isGlobal: true,
        };
    }

    if (status === 404) {
        return {
            status,
            message: serverMessage || 'The requested resource could not be found.',
            isGlobal: false,
        };
    }

    return {
        status,
        message: serverMessage || 'Request could not be completed.',
        isGlobal: false,
    };
};
