import axios from 'axios';
import { normalizeApiError } from '../utils/api_error_handler';
import { setAppError } from '../features/errors/app_errors_slice';

const api = axios.create({
    baseURL: process.env.API_BASE_URL || 'http://localhost:8000',
    withCredentials: true,
    xsrfCookieName: 'csrftoken',
    xsrfHeaderName: 'X-CSRFToken',
});

export const attachApiInterceptors = (store) => {
    api.interceptors.response.use(
        (response) => response,
        (error) => {
            const normalized = normalizeApiError(error);
            if (normalized.isGlobal && store?.dispatch) {
                store.dispatch(setAppError(normalized.message));
            }
            return Promise.reject(error);
        }
    );
};

export default api;
