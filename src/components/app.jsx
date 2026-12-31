import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import WatchPage from './watch/watch_page';
import NavBar from './navbar/navbar';
import Footer from './footer';
import HomePage from './homepage/homepage';
import HomePageHeader from "./homepage/homepage_header";
import { useDispatch, useSelector } from 'react-redux';
import PrivateRoutes from '../utils/private_routes';
import Browse from './browse/browse';
import CatalogPage from './catalog/catalog_page';
import AppDataOrchestrator from './browse/components/app_data_orchestrator';
import SessionForm from './session/session_form';
import '../../assets/stylesheets/main.scss';
import ProfilePage from './profile/profile_page';
import { selectDetailsModalStatus, selectIsMediaOverlayOpen, selectModalType } from '../features/ui/media_overlay_slice';
import MediaOverlay from './modals/media_overlay';
import { selectIsTooltipOverlayOpen } from '../features/ui/tooltip_overlay_slice';
import TooltipOverlay from './modals/tooltip_modal';
import WatchlistLimitNotice from './modals/alerts/watchlist_limit_notice';
import AppErrorNotice from './modals/alerts/app_error_notice';
import { checkAuthStatus } from '../utils/auth_api_util';
import BackdropBackground from './modals/details_modal/backdrop_background';
import { useMediaOverlay } from '../features/ui/useMediaOverlay';
import DesktopOnlyGuard from './common/desktop_only_guard';

const AUTHED_NAV_FOOTER_PATHS = [
    'browse',
    'tv-shows',
    'movies',
    'latest',
    'watchlist',
    'search',
    'genre/:genreId',
    'title/:id',
];

const App = () => {
    const dispatch = useDispatch();
    const location = useLocation();
    const navigate = useNavigate();

    const { completeDetailsOpen } = useMediaOverlay();

    const modalType = useSelector(selectModalType);
    const detailsModalStatus = useSelector(selectDetailsModalStatus);
    const isMediaOverlayOpen = useSelector(selectIsMediaOverlayOpen);
    const isTooltipOverlayOpen = useSelector(selectIsTooltipOverlayOpen);

    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    const renderMultiRoutes = ({ element: Element, paths, ...rest }) =>
        paths.map((path) => <Route key={path} path={path} {...rest} element={Element} />);

    useEffect(() => {
        dispatch(checkAuthStatus());
    }, [dispatch]);

    useLayoutEffect(() => {
        if (detailsModalStatus !== 'preparing') return;

        window.scrollTo(0, 0);
        completeDetailsOpen();
    }, [detailsModalStatus]);

    useEffect(() => {
        setIsDetailsOpen(modalType === 'details');
    }, [modalType]);

    useEffect(() => {
        if ('scrollRestoration' in window.history) {
            window.history.scrollRestoration = 'manual';
        }

        const handleBeforeUnload = () => {
            window.scrollTo(0, 0);
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, []);

    useEffect(() => {
        if (location.pathname === '/browse') {
            const titleNum = new URLSearchParams(location.search).get('jbv');
            if (titleNum) {
                window.scrollTo(0, 0);
                navigate(`/title/${titleNum}`, { replace: true });
            }
        }
    }, []);

    useLayoutEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, [location.pathname]);

    return (
        <DesktopOnlyGuard>
            {isTooltipOverlayOpen && <TooltipOverlay />}
            <WatchlistLimitNotice />
            <AppErrorNotice />

            <div className='app-layout-group'>
                <Routes>
                    <Route element={<PrivateRoutes />}>
                        <Route path='/watch/:programId' element={<WatchPage />} />
                    </Route>
                    <Route path='*' element={null} />
                </Routes>

                {/* Navbar & Data Hydration */}
                <Routes>
                    {renderMultiRoutes({ paths: ['/', '/login', '/signup'], element: <HomePageHeader /> })}
                    <Route element={<PrivateRoutes />}>
                        {renderMultiRoutes({
                            paths: AUTHED_NAV_FOOTER_PATHS,
                            element: (
                                <>
                                    <AppDataOrchestrator />
                                    <NavBar />
                                </>
                            ),
                        })}
                    </Route>
                    <Route path='*' element={null} />
                </Routes>

                {/* Content Area */}
                <Routes>
                    <Route path='/' element={<HomePage />} exact />
                    <Route path='login' element={<SessionForm />} exact />
                    <Route path='signup' element={<SessionForm />} exact />

                    <Route element={<PrivateRoutes />}>
                        <Route path='profiles' element={<ProfilePage />} />
                        <Route path='manage-profiles' element={<ProfilePage />} />
                        <Route path='browse' element={<Browse />} />
                        <Route path='tv-shows' element={<CatalogPage key='tv-shows' pageType='tv-shows' />} />
                        <Route path='movies' element={<CatalogPage key='movies' pageType='movies' />} />
                        <Route path='latest' element={<CatalogPage key='latest' pageType='latest' />} />
                        <Route path='watchlist' element={<CatalogPage key='watchlist' pageType='watchlist' />} />
                        <Route path='search' element={<CatalogPage key='search' pageType='search' />} />
                        <Route path='genre/:genreId' element={<CatalogPage key='genre' pageType='genre' />} />
                        <Route path='title/:id' element={<Browse />} />
                        <Route path='watch/:programId' element={null} />
                    </Route>

                    <Route path='*' element={<Navigate to='/browse' replace />} />
                </Routes>

                {/* Footer */}
                <Routes>
                    {renderMultiRoutes({ paths: AUTHED_NAV_FOOTER_PATHS, element: <Footer /> })}
                    <Route path='*' element={null} />
                </Routes>
            </div>

            {isMediaOverlayOpen && <MediaOverlay />}
            {modalType === 'details' ? <BackdropBackground /> : ''}
        </DesktopOnlyGuard>
    );
};

export default App;
