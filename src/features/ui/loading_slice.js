import { createSlice } from '@reduxjs/toolkit';
import { fetchAllPrograms } from '../../utils/programs_api_util';

const initialState = {
    programsLoading: false,
};

const loadingSlice = createSlice({
    name: 'loading',
    initialState,
    reducers: {
        startLoadingPrograms: (state) => {
            state.programsLoading = true;
        },
        endLoadingPrograms: (state) => {
            state.programsLoading = false;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAllPrograms.pending, (state) => {
                state.programsLoading = true;
            })
            .addCase(fetchAllPrograms.fulfilled, (state) => {
                state.programsLoading = false;
            })
            .addCase(fetchAllPrograms.rejected, (state) => {
                state.programsLoading = false;
            });
    },
});

export const { startLoadingPrograms, endLoadingPrograms } = loadingSlice.actions;
export default loadingSlice.reducer;

export const selectAreProgramsLoading = (state) => state.ui.loading.programsLoading;
