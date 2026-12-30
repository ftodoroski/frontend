import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import '../../../assets/stylesheets/profile.scss';
import { fetchAllProfiles } from '../../utils/profiles_api_util';
import ProfileFormModal from '../modals/profile_form_modal.jsx';
import ProfileActionNotice from '../modals/alerts/profile_action_notice.jsx';
import { openModal } from '../../features/ui/profile_manager_overlay_slice.js';
import { IoMdAddCircle } from 'react-icons/io';
import PencilIcon from '../../../assets/images/pencil_icon.jsx';
import BACKGROUNDS from '../../../assets/images/profile_icons/profile_icons';
import { currentProfile } from '../../features/auth/auth_slice.js';
import { fetchAllPrograms } from '../../utils/programs_api_util';
import { fetchGenres } from '../../utils/genres_api_util';
import { fetchWatchlistPrograms } from '../../utils/watchlist_api_util';
import { selectAllProfiles } from '../../features/entities/profiles_slice.js';
import { selectAllPrograms } from '../../features/entities/programs_slice.js';
import { selectAllGenres } from '../../features/entities/genres_slice.js';

const MAX_PROFILES = 3;

const ProfilePage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const profiles = useSelector(selectAllProfiles);
    const programs = useSelector(selectAllPrograms);
    const genres = useSelector(selectAllGenres);
    const dispatch = useDispatch();

    const [actionNotice, setActionNotice] = useState(null);

    const triggerNotice = useCallback((message) => {
        setActionNotice({ message, timestamp: Date.now() });
    }, []);

    useEffect(() => {
        const hasPrograms = Array.isArray(programs)
            ? programs.length > 0
            : Object.keys(programs || {}).length > 0;
        const hasGenres = Array.isArray(genres)
            ? genres.length > 0
            : Object.keys(genres || {}).length > 0;

        if (!hasPrograms) dispatch(fetchAllPrograms());
        if (!hasGenres) dispatch(fetchGenres());
    }, []);

    useEffect(() => {
        if (profiles.length === 0) dispatch(fetchAllProfiles());
    }, [profiles, dispatch]);

    const selectProfile = (e, profile) => {
        e.preventDefault();

        dispatch(currentProfile(profile));
        dispatch(fetchWatchlistPrograms(profile.id)).finally(() => {
            navigate('/browse');
        });
    };

    const toggleProfileView = (e) => {
        e.preventDefault();

        if (location.pathname === '/profiles') {
            navigate('/manage-profiles');
        } else {
            navigate('/profiles');
        }
    };

    const handleAddProfileClick = () => {
        if (profiles.length >= MAX_PROFILES) {
            triggerNotice('Maximum of 3 profiles reached. Unable to create another profile.');
            return;
        }
        dispatch(openModal({ type: 'newProfile', icon: profiles.length }));
    };

    const createProfile = () => {
        const isAtLimit = profiles.length >= MAX_PROFILES;
        return (
            <li
                key="add-profile"
                className={`profile ${isAtLimit ? 'profile--disabled' : ''}`.trim()}
                aria-disabled={isAtLimit}
                onClick={handleAddProfileClick}
            >
                <div className='profile-icon profile-icon-add'>
                    <IoMdAddCircle className='add' />
                </div>
                <span className='profile-name'>Add Profile</span>
            </li>
        );
    };

    const renderProfiles = (profiles, { createProfile }) => {
        return (
            <section key='profiles-view' className='profile-form'>
                <div className='watching'>Who's watching?</div>
                <ul className='profile-list'>
                    {profiles.map((profile, i) => {
                        return (
                            <li
                                key={profile.id ?? i}
                                className='profile'
                                value={profile.id}
                                onClick={(e) => selectProfile(e, profile)}
                            >
                                <div
                                    className='profile-icon'
                                    style={{ backgroundImage: `url('${BACKGROUNDS[i]}')` }}
                                />
                                <span className='profile-name'>{profile.name}</span>
                            </li>
                        );
                    })}
                    {createProfile()}
                </ul>
                <button className='manage' onClick={toggleProfileView}>
                    Manage Profiles
                </button>
            </section>
        );
    };

    const renderManageProfiles = (profiles, { createProfile }) => {
        return (
            <section key='manage-profiles-view' className='profile-form'>
                <div className='watching'>Manage Profiles:</div>
                <ul className='profile-list'>
                    {profiles.map((profile, i) => {
                        return (
                            <li
                                key={profile.id ?? i}
                                className='profile'
                                value={profile.id}
                                onClick={() => dispatch(openModal({ type: 'editProfile', profile, icon: i }))}
                            >
                                <div
                                    className='profile-icon'
                                    style={{ backgroundImage: `url('${BACKGROUNDS[i]}')` }}
                                >
                                    <div className='edit-mode' />
                                    <PencilIcon />
                                </div>
                                <span className='profile-name'>{profile.name}</span>
                            </li>
                        );
                    })}
                    {createProfile()}
                </ul>
                <button className='done' onClick={toggleProfileView}>
                    Done
                </button>
            </section>
        );
    };

    const profileView =
        location.pathname === '/profiles'
            ? renderProfiles(profiles, { createProfile })
            : renderManageProfiles(profiles, { createProfile });

    return (
        <>
            <div className='profile-page-header' />
            <main className='profile-page'>
                <ProfileActionNotice
                    notice={actionNotice}
                    onDismiss={() => setActionNotice(null)}
                />
                <ProfileFormModal onNotify={triggerNotice} />
                {profileView}
            </main>
        </>
    );
};

export default ProfilePage;
