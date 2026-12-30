import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { reducers } from '../features/root_reducer';
import { attachApiInterceptors } from '../api/client';

const appReducer = combineReducers(reducers);

const rootReducer = (state, action) => {
    if (action.type === 'SIGN_OUT') {
        state = undefined;
    }

    return appReducer(state, action);
};

const store = configureStore({
    reducer: rootReducer,
});

attachApiInterceptors(store);

export default store;
