import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { removeErrors } from '../../features/errors/session_errors_slice';
import '../../../assets/stylesheets/session.scss';
import { ImCheckboxChecked } from 'react-icons/im';
import { loginSuccess } from '../../utils/auth_api_util';
import { DEMO_CREDENTIALS } from '../../utils/credentials_api_testing';

const SessionForm = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const store = useSelector((state) => state);
    const dispatch = useDispatch();

    const [demoNotice, setDemoNotice] = useState(false);

    const currentPath = location.pathname;
    const sessionErrorText = store.errors.session;
    const authActionText = currentPath === '/login' ? 'Sign In' : 'Sign Up';

    const handleDisabledInput = () => {
        setDemoNotice(true);
    };

    const handleRedirect = (e) => {
        e.preventDefault();

        currentPath === '/login' ? navigate('/signup') : navigate('/login');
        setDemoNotice(false);
        dispatch(removeErrors());
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setDemoNotice(true);
    };

    const loginAsDemoUser = (e) => {
        e.preventDefault();

        dispatch(loginSuccess(DEMO_CREDENTIALS)).then(() => navigate('/profiles'));
    };

    const renderAuthRedirect = () => {
        const signupSection = (
            <section className='redirect'>
                New to Animeflix?{' '}
                <div id='form-redirect' onClick={handleRedirect}>
                    {`${' '}Sign up now!`}
                </div>
            </section>
        );

        const loginSection = (
            <section className='redirect'>
                Have an account?{' '}
                <div id='form-redirect' onClick={handleRedirect}>
                    {`${' '}Sign in!`}
                </div>
            </section>
        );

        return currentPath === '/login' ? signupSection : loginSection;
    };

    const renderErrorMessage = () => {
        if (demoNotice || sessionErrorText) {
            return (
                <section className='session-error'>
                    Manual {currentPath === '/login' ? 'sign in' : 'sign up'} is disabled for this portfolio demo. Please click the <strong>Demo</strong> button below to explore!
                </section>
            );
        }
        return '';
    };

    const renderCaptcha = () => {
        return (
            <p className='captcha-section'>
                This page is protected by Google reCAPTCHA to ensure you're not a bot.{' '}
                <span className='learn-more'>Learn more.</span>
            </p>
        );
    };

    return (
        <main className='session-form-background'>
            <section className='session-form-container'>
                <h2>{authActionText}</h2>

                <form className='session-form' onSubmit={handleSubmit}>
                    {renderErrorMessage()}

                    <div className='form-group-container'>
                        <div className='form-group'>
                            <input
                                type="text"
                                value=""
                                style={{ cursor: 'not-allowed' }}
                                readOnly
                                onClick={handleDisabledInput}
                            />
                            <label>Email</label>
                        </div>
                    </div>

                    <div className='form-group-container'>
                        <div className='form-group'>
                            <input
                                type="password"
                                value=""
                                style={{ cursor: 'not-allowed' }}
                                readOnly
                                onClick={handleDisabledInput}
                            />
                            <label>Password</label>
                        </div>
                    </div>

                    <button type='submit' className='session-auth-button'>{authActionText}</button>
                    <button className='session-demo-button' onClick={loginAsDemoUser}>Demo</button>

                    <div className='remember-container'>
                        <div className="remember">
                            <ImCheckboxChecked className='remember-svg' />
                            <label className='remember-me'>Remember Me</label>
                        </div>
                        <p className='need-help'>Need help?</p>
                    </div>
                </form>

                {renderAuthRedirect()}
                {renderCaptcha()}
            </section>
        </main>
    );
};

export default SessionForm;
