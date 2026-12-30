import { createSlice } from '@reduxjs/toolkit';
import {
    fetchWatchlistPrograms,
    addProgramToWatchlist,
    deleteProgramFromWatchlist,
} from '../../utils/watchlist_api_util';
import { logoutProfile } from '../auth/auth_slice';

const initialState = [];

const watchlistSlice = createSlice({
    name: 'watchlist',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchWatchlistPrograms.pending, () => {
                return [];
            })
            .addCase(fetchWatchlistPrograms.fulfilled, (_, action) => {
                return action.payload;
            })
            .addCase(addProgramToWatchlist.fulfilled, (state, action) => {
                state.push(action.payload);
            })
            .addCase(deleteProgramFromWatchlist.fulfilled, (state, action) => {
                return state.filter((watchlist) => watchlist.id !== action.meta.arg);
            })
            .addCase(logoutProfile, () => {
                return [];
            });
    },
});

export default watchlistSlice.reducer;

export const selectWatchlist = (state) => state.entities.watchlist;
