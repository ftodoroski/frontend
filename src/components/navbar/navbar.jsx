import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
    currentProfile as setCurrentProfile,
    logoutProfile,
    selectCurrentProfile,
    selectUser,
} from '../../features/auth/auth_slice';
import '../../../assets/stylesheets/navbar.scss';
import logo from '../../../assets/images/animeflix-logo.svg';
import searchIcon from '../../../assets/images/search-icon.svg';
import bellIcon from '../../../assets/images/bell-icon.svg';
import BACKGROUNDS from '../../../assets/images/profile_icons/profile_icons';
import { IoCloseSharp } from 'react-icons/io5';
import pencilIcon from '../../../assets/images/dropdown_menu_icons/pencil_icon.svg';
import transferProfileIcon from '../../../assets/images/dropdown_menu_icons/transfer_profile_icon.svg';
import accountIcon from '../../../assets/images/dropdown_menu_icons/account_icon.svg';
import helpIcon from '../../../assets/images/dropdown_menu_icons/help_icon.svg';
import { selectAllProfiles } from '../../features/entities/profiles_slice';
import { fetchAllProfiles } from '../../utils/profiles_api_util';
import { fetchWatchlistPrograms } from '../../utils/watchlist_api_util';
import { selectModalType } from '../../features/ui/media_overlay_slice';

const MAX_SEARCH_LENGTH = 80;

const NAV_TABS = [
    { endpoint: 'browse', label: 'Home' },
    { endpoint: 'tv-shows', label: 'TV Shows' },
    { endpoint: 'movies', label: 'Movies' },
    { endpoint: 'latest', label: 'New & Popular' },
    { endpoint: 'watchlist', label: 'My List' },
];

const NavBar = () => {
    const dispatch = useDispatch();
    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const profiles = useSelector(selectAllProfiles);
    const currentProfile = useSelector(selectCurrentProfile);
    const currentUser = useSelector(selectUser);
    const modalType = useSelector(selectModalType);

    const placeholder = 'Titles, people, genres';
    const [searchQuery, setSearchQuery] = useState('');
    const [searchBar, setSearchBar] = useState('');
    const [menuDropdown, setMenuDropdown] = useState('none');
    const [isHovering, setIsHovering] = useState(false);
    const [isBrowseMenuOpen, setIsBrowseMenuOpen] = useState(false);
    const [scrollPosition, setScrollPosition] = useState([0, 0]);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    const dropdownTimerId = useRef(null);
    const browseTimerId = useRef(null);
    const browseContainerRef = useRef(null);
    const previousRouteRef = useRef('/browse');

    useEffect(() => {
        return () => {
            clearTimeout(dropdownTimerId.current);
            clearTimeout(browseTimerId.current);
        };
    }, []);

    useEffect(() => {
        if (!location.pathname.startsWith('/search')) {
            previousRouteRef.current = location.pathname;
        }
        setIsBrowseMenuOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        if (location.pathname === '/search') {
            const q = searchParams.get('q') || '';
            setSearchQuery(q);
            if (q) setSearchBar('searchbar-active');
        }
    }, [location.pathname, searchParams]);

    useEffect(() => {
        setIsDetailsOpen(modalType === 'details');
    }, [modalType]);

    useEffect(() => {
        if (currentUser.userId) {
            dispatch(fetchAllProfiles());
        }
    }, [dispatch, currentUser.userId]);

    useEffect(() => {
        if (modalType === 'details') return;

        const handleScroll = () => {
            setScrollPosition([window.scrollX, window.scrollY]);
        };

        document.addEventListener('scroll', handleScroll);
        return () => document.removeEventListener('scroll', handleScroll);
    }, [modalType]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (browseContainerRef.current && !browseContainerRef.current.contains(e.target)) {
                setIsBrowseMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleSearchBar = () => {
        setSearchBar((prev) => (!prev ? 'searchbar-active' : ''));
    };

    const handleSearchChange = (e) => {
        const value = e.target.value.slice(0, MAX_SEARCH_LENGTH);
        setSearchQuery(value);

        if (value.trim()) {
            navigate(`/search?q=${encodeURIComponent(value)}`, {
                replace: location.pathname === '/search',
            });
        } else {
            navigate(previousRouteRef.current || '/browse', { replace: true });
        }
    };

    const handleManageProfileNav = () => {
        dispatch(logoutProfile());
        navigate('/manage-profiles');
    };

    const handleSwitchProfile = (profile) => {
        clearTimeout(dropdownTimerId.current);
        setMenuDropdown('none');
        setIsHovering(false);

        dispatch(setCurrentProfile(profile));
        dispatch(fetchWatchlistPrograms(profile.id)).finally(() => {
            if (location.pathname !== '/browse') {
                navigate('/browse');
            }
        });
    };

    const openAccountMenu = () => {
        clearTimeout(dropdownTimerId.current);
        setMenuDropdown('block');
        setIsHovering(true);
    };

    const closeAccountMenuDelayed = () => {
        clearTimeout(dropdownTimerId.current);
        dropdownTimerId.current = setTimeout(() => {
            setMenuDropdown('none');
            setIsHovering(false);
        }, 250);
    };

    const openBrowseMenu = () => {
        clearTimeout(browseTimerId.current);
        setIsBrowseMenuOpen(true);
    };

    const closeBrowseMenuDelayed = () => {
        browseTimerId.current = setTimeout(() => {
            setIsBrowseMenuOpen(false);
        }, 200);
    };

    const handleBlur = () => {
        if (!searchQuery) {
            toggleSearchBar();
        }
    };

    const handleCloseSearchBar = () => {
        setSearchQuery('');
        setSearchBar('');
        if (location.pathname === '/search') {
            navigate(previousRouteRef.current || '/browse');
        }
    };

    const handleLogout = () => {
        dispatch({ type: 'SIGN_OUT' });
        navigate('/');
    };

    const renderSearchBox = () => (
        <div className='searchbox secondary-nav-element'>
            <img src={searchIcon} alt="search-icon" className='search-icon' />
            <input
                type="text"
                className='search-input'
                value={searchQuery}
                placeholder={placeholder}
                maxLength={MAX_SEARCH_LENGTH}
                onChange={handleSearchChange}
                onBlur={handleBlur}
                autoFocus
            />
            <IoCloseSharp
                className='close'
                onClick={handleCloseSearchBar}
                style={{ visibility: searchQuery ? 'visible' : 'hidden' }}
            />
        </div>
    );

    const renderTabListItem = ({ endpoint, label }) => {
        const isCurrent = location.pathname.includes(endpoint);
        return isCurrent ? (
            <li key={endpoint} className='current'>{label}</li>
        ) : (
            <li
                key={endpoint}
                className='nav-tab'
                onClick={() => navigate(`/${endpoint}`)}
            >
                {label}
            </li>
        );
    };

    const renderBrowseDropdownItem = ({ endpoint, label }) => {
        const isCurrent = location.pathname.includes(endpoint);
        return (
            <li
                key={endpoint}
                className={`browse-dropdown-item ${isCurrent ? 'current' : ''}`}
                onClick={() => {
                    setIsBrowseMenuOpen(false);
                    if (!isCurrent) navigate(`/${endpoint}`);
                }}
            >
                {label}
            </li>
        );
    };

    const currentProfileIndex = profiles.findIndex((prof) => prof.id === currentProfile?.id);
    const activeAvatar = BACKGROUNDS[currentProfileIndex >= 0 ? currentProfileIndex : 0];

    const renderListProfile = (profile, originalIdx) => (
        <li
            key={profile.id}
            className='dropdown-profile'
            onClick={() => handleSwitchProfile(profile)}
        >
            <img src={BACKGROUNDS[originalIdx]} alt="profile icon" />
            <p>{profile.name}</p>
        </li>
    );

    const defaultBackgroundStyle = {
        backgroundColor: 'transparent',
        backgroundImage: 'linear-gradient(180deg, rgba(0, 0, 0, .7) 10%, transparent)',
        transition: 'background-color 0.4s ease, height 0.3s ease',
    };

    const backgroundStyle = {
        backgroundColor: 'rgb(20, 20, 20)',
        transition: 'background-color 0.4s ease, height 0.3s ease',
        position: 'fixed',
        top: 0,
        right: 0,
        left: 0,
    };

    const lockScrollStyles = isDetailsOpen
        ? {
            position: 'fixed',
            top: 0,
        }
        : {};

    return (
        <header className='nav' style={lockScrollStyles}>
            <nav
                className='nav-content'
                style={scrollPosition[1] > 1 ? backgroundStyle : defaultBackgroundStyle}
            >
                <img
                    src={logo}
                    alt="logo"
                    className="nav-logo"
                    onClick={() => navigate('/browse')}
                />

                {/* Full Desktop Navigation (> 950px) */}
                <ul className='primary-nav'>
                    {NAV_TABS.map(renderTabListItem)}
                </ul>

                {/* Compact Netflix "Browse ▾" Dropdown (<= 950px) */}
                <div
                    className='browse-menu-container'
                    ref={browseContainerRef}
                    onMouseEnter={openBrowseMenu}
                    onMouseLeave={closeBrowseMenuDelayed}
                >
                    <button
                        type="button"
                        className='browse-trigger'
                        onClick={() => setIsBrowseMenuOpen((prev) => !prev)}
                        aria-expanded={isBrowseMenuOpen}
                    >
                        <span>Browse</span>
                        <span
                            className='caret'
                            style={isBrowseMenuOpen ? { transform: 'rotate(0.5turn)' } : {}}
                        />
                    </button>

                    {isBrowseMenuOpen && (
                        <ul className='browse-dropdown-menu'>
                            {NAV_TABS.map(renderBrowseDropdownItem)}
                        </ul>
                    )}
                </div>

                <div className='secondary-nav'>
                    {searchBar ? (
                        renderSearchBox()
                    ) : (
                        <button className='search-icon-focus secondary-nav-element'>
                            <img
                                src={searchIcon}
                                alt="search-icon"
                                className='search-icon secondary-nav-element nav-element-hover'
                                onClick={toggleSearchBar}
                            />
                        </button>
                    )}

                    <img
                        src={bellIcon}
                        alt="notification-icon"
                        className='bell-icon secondary-nav-element nav-element-hover'
                    />

                    {/* Account Dropdown Menu */}
                    <div
                        className='account-menu-container secondary-nav-element'
                        onMouseEnter={openAccountMenu}
                        onMouseLeave={closeAccountMenuDelayed}
                    >
                        <div className='account-dropdown-buttons nav-element-hover'>
                            <div
                                className='profile-menu-icon'
                                style={{ backgroundImage: `url('${activeAvatar}')` }}
                            />
                            <div
                                className='caret'
                                style={isHovering ? { transform: 'rotate(0.5turn)' } : {}}
                            />
                        </div>

                        <div
                            className='menu'
                            style={{ display: menuDropdown }}
                        >
                            <ul className='dropdown-menu-profiles'>
                                {profiles
                                    .map((prof, idx) => ({ prof, idx }))
                                    .filter(({ prof }) => prof.id !== currentProfile?.id)
                                    .map(({ prof, idx }) => renderListProfile(prof, idx))}
                            </ul>

                            <ul className='sub-menu-list'>
                                <li className='sub-menu-item' onClick={handleManageProfileNav}>
                                    <img src={pencilIcon} alt='pencil icon' />
                                    <p>Manage Profiles</p>
                                </li>

                                <li className='sub-menu-item'>
                                    <img src={transferProfileIcon} alt='transfer icon' />
                                    <p>Transfer Profile</p>
                                </li>

                                <li className='sub-menu-item'>
                                    <img src={accountIcon} alt='account icon' />
                                    <p>Account</p>
                                </li>

                                <li className='sub-menu-item'>
                                    <img src={helpIcon} alt='help icon' />
                                    <p>Help Center</p>
                                </li>
                            </ul>

                            <div className='signout-container' onClick={handleLogout}>
                                <p>Sign out of Animeflix</p>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
        </header>
    );
};

export default NavBar;
