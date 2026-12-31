import { combineReducers } from "redux";
import programsReducer from './programs_slice'
import genresReducer from './genres_slice'
import searchReducer from './search_slice'
import profilesReducer from './profiles_slice'
import watchlistReducer from './watchlist_slice'

export default combineReducers({
    programs: programsReducer,
    genres: genresReducer,
    search: searchReducer,
    profiles: profilesReducer,
    watchlist: watchlistReducer,
    // likes: likesReducer,
    // dislikes: dislikesReducer
})
