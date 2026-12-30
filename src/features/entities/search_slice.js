import { createSlice } from '@reduxjs/toolkit'
import { fetchSearchedPrograms } from '../../utils/programs_api_util'

const initialState = []

const searchSlice = createSlice({
    name: 'search',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchSearchedPrograms.fulfilled, (_, action) => {
            const payload = action.payload;
            if (Array.isArray(payload)) return payload;
            return payload?.searchlist || payload?.programs || [];
        })
    }
})

export default searchSlice.reducer
