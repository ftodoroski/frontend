import { createSlice } from '@reduxjs/toolkit';

const initialState = null;

const appErrorsSlice = createSlice({
    name: 'app',
    initialState,
    reducers: {
        setAppError: (_, action) => {
            const message =
                typeof action.payload === 'string'
                    ? action.payload
                    : action.payload?.message || 'An unexpected error occurred.';
            return { message, timestamp: Date.now() };
        },
        clearAppError: () => initialState,
    },
});

export const { setAppError, clearAppError } = appErrorsSlice.actions;

export const selectAppError = (state) => state.errors?.app;

export default appErrorsSlice.reducer;
