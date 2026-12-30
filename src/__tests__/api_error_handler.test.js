import { normalizeApiError } from '../util/api_error_handler';

describe('normalizeApiError', () => {
    test('returns fallback message when error object is missing', () => {
        const result = normalizeApiError(null);

        expect(result).toEqual({
            status: null,
            message: 'An unexpected error occurred.',
            isGlobal: true,
        });
    });

    test('marks network offline errors as global', () => {
        const result = normalizeApiError({ message: 'Network Error' });

        expect(result.status).toBeNull();
        expect(result.isGlobal).toBe(true);
        expect(result.message).toMatch(/unable to reach the server/i);
    });

    test('marks request timeouts (ECONNABORTED) as global', () => {
        const result = normalizeApiError({ code: 'ECONNABORTED' });

        expect(result.status).toBeNull();
        expect(result.isGlobal).toBe(true);
        expect(result.message).toMatch(/timed out/i);
    });

    test('marks 500+ server errors as global and extracts server detail', () => {
        const result = normalizeApiError({
            response: {
                status: 503,
                data: { detail: 'Service temporarily unavailable.' },
            },
        });

        expect(result).toEqual({
            status: 503,
            message: 'Service temporarily unavailable.',
            isGlobal: true,
        });
    });

    test('marks 404 and 400 client errors as non-global so forms handle them locally', () => {
        const notFound = normalizeApiError({
            response: { status: 404, data: {} },
        });
        const badRequest = normalizeApiError({
            response: { status: 400, data: { error: 'Invalid credentials' } },
        });

        expect(notFound.isGlobal).toBe(false);
        expect(badRequest.isGlobal).toBe(false);
        expect(badRequest.message).toBe('Invalid credentials');
    });
});
