import { createSlice } from '@reduxjs/toolkit'
import { fetchWatchlistPrograms, addProgramToWatchlist, deleteProgramFromWatchlist } from '../../utils/watchlist_api_util'


const initialState = ''

const watchlistErrorsSlice = createSlice({
    name: 'watchlist',
    initialState,
    reducers: {
        watchlistLimitReached: (_, action) => {
            return action.payload || 'My List is limited to 20 titles. Remove a title to add more.'
        },
        clearWatchlistError: () => {
            return ''
        },
    },
    extraReducers: (builder) => {
        builder.addCase(fetchWatchlistPrograms.rejected, (_, action) => {
            return 'Unable to fetch watchlist'
        })
            .addCase(addProgramToWatchlist.rejected, (state, action) => {
                return 'Item already added'
            })
            .addCase(deleteProgramFromWatchlist.rejected, (state, action) => {
                return 'No item with that id exists'
            })
    }
})

export const { watchlistLimitReached, clearWatchlistError } = watchlistErrorsSlice.actions

export const selectWatchlistError = (state) => state.errors.watchlist

export default watchlistErrorsSlice.reducer
