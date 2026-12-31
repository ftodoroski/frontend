import { createSlice } from '@reduxjs/toolkit'
import { fetchAllPrograms, fetchProgram } from '../../utils/programs_api_util'


const initialState = {}

const programsSlice = createSlice({
    name: 'programs', 
    initialState, 
    reducers: {}, 
    extraReducers: (builder) => {
        builder.addCase(fetchAllPrograms.fulfilled, (_, action) => {
            return action.payload
        })
        .addCase(fetchProgram.fulfilled, (_, action) => {
            return action.payload
        })
    }
})

export default programsSlice.reducer

export const selectAllPrograms = state => state.entities.programs
