import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from './app';
import { Provider } from 'react-redux';
import ErrorBoundary from './common/error_boundary';

const Root = ({ store }) => {
    return (
        <Provider store={store}>
            <BrowserRouter>
                <ErrorBoundary>
                    <Routes>
                        <Route path='/*' element={<App />} />
                    </Routes>
                </ErrorBoundary>
            </BrowserRouter>
        </Provider>
    );
};

export default Root;
