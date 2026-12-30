import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { closeModal, selectProfileManagerOverlay } from '../../features/ui/profile_manager_overlay_slice';
import '../../../assets/stylesheets/profile.scss';
import onChangeHandlerInput from '../../utils/on_change_handler_input_util';
import BACKGROUNDS from '../../../assets/images/profile_icons/profile_icons';
import { createProfile, modifyProfile } from '../../utils/profiles_api_util';
import { currentProfile, selectCurrentUserId } from '../../features/auth/auth_slice';
import { selectAllProfiles } from '../../features/entities/profiles_slice';

const MAX_PROFILES = 3;

const capitalizeFirstLetter = (str) => {
    const trimmed = str.trim();
    if (!trimmed) return '';
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
};

const ProfileForm = ({ onNotify }) => {
    const [name, setName] = useState('');
    const [errorActive, setErrorActive] = useState('');
    const profileOverlay = useSelector(selectProfileManagerOverlay);
    const userId = useSelector(selectCurrentUserId);
    const profiles = useSelector(selectAllProfiles);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { profile, icon } = profileOverlay;
    const formType = profileOverlay.type === 'newProfile' ? 'new' : 'edit';

    useEffect(() => {
        if (formType === 'edit' && profile?.name) {
            setName(profile.name);
        }
    }, [formType, profile]);

    const isNameValid = () => {
        const trimmed = name.trim();
        return trimmed !== '' && isNaN(trimmed[0]);
    };

    const handleNameValidation = () => {
        isNameValid() ? setErrorActive('') : setErrorActive('error-active');
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!isNameValid()) {
            handleNameValidation();
            return;
        }

        const formattedName = capitalizeFirstLetter(name);

        if (formType === 'edit') {
            dispatch(modifyProfile({ name: formattedName, profileId: profile.id }));
            dispatch(closeModal());
            return;
        }

        if (profiles.length >= MAX_PROFILES) {
            onNotify?.('Maximum of 3 profiles reached. Unable to create another profile.');
            dispatch(closeModal());
            return;
        }

        dispatch(createProfile({ name: formattedName, user: userId })).then((res) => {
            const created = res.payload;
            if (created) {
                dispatch(currentProfile(created));
                navigate('/browse');
            }
        });
        dispatch(closeModal());
    };

    const handleDelete = (e) => {
        e.preventDefault();
        onNotify?.('Deleting profiles is disabled on this demo account.');
    };

    const renderForm = () => {
        if (formType === 'new') {
            return (
                <>
                    {/* 1 */}
                    <div className='form-heading'>
                        <h1>Add Profile</h1>
                        <h2>Add a profile for another person watching Animeflix.</h2>
                    </div>

                    {/* 2 */}
                    <div className='form-container'>
                        <div className='profile-entry'>
                            <div
                                className='profile-add-avatar'
                                style={{ backgroundImage: `url('${BACKGROUNDS[icon]}')` }}
                            />

                            <div className='profile-add-name-container'>
                                <input
                                    type="text"
                                    value={name}
                                    placeholder='Name'
                                    className={`profile-name-input ${errorActive}`}
                                    autoFocus
                                    onBlur={handleNameValidation}
                                    onChange={onChangeHandlerInput(setName)}
                                />
                                <p className={`profile-name-error ${errorActive}`}>
                                    Please enter a name
                                </p>
                            </div>
                        </div>

                        <div className='profile-form-buttons'>
                            <button
                                className='add-profile profile-button'
                                onClick={handleSubmit}
                            >
                                Continue
                            </button>

                            <button
                                className='cancel profile-button'
                                onClick={() => dispatch(closeModal())}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </>
            );
        }

        return (
            <>
                {/* 1 */}
                <div className='form-heading'>
                    <h1 className='edit-profile-heading'>Edit Profile</h1>
                </div>

                {/* 2 */}
                <div className='form-container'>
                    <div className='profile-entry'>
                        <div
                            className='profile-add-avatar'
                            style={{ backgroundImage: `url('${BACKGROUNDS[icon]}')` }}
                        />

                        <div className='profile-add-name-container'>
                            <input
                                type="text"
                                value={name}
                                placeholder='Name'
                                className={`profile-name-input ${errorActive}`}
                                autoFocus
                                onBlur={handleNameValidation}
                                onChange={onChangeHandlerInput(setName)}
                            />
                            <p className={`profile-name-error ${errorActive}`}>
                                Please enter a name
                            </p>
                        </div>
                    </div>

                    <div className='profile-form-buttons'>
                        <button
                            className='save-profile profile-button'
                            onClick={handleSubmit}
                        >
                            Save
                        </button>

                        <button
                            className='cancel profile-button'
                            onClick={() => dispatch(closeModal())}
                        >
                            Cancel
                        </button>

                        {profiles.length > 1 && (
                            <button
                                className='delete profile-button'
                                onClick={handleDelete}
                            >
                                Delete
                            </button>
                        )}
                    </div>
                </div>
            </>
        );
    };

    return renderForm();
};

export default ProfileForm;
