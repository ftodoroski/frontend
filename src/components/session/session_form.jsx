import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { removeErrors, signUpIntentionalError } from '../../features/errors/session_errors_slice';
import onChangeHandlerInput from '../../utils/on_change_handler_input_util';
import '../../../assets/stylesheets/session.scss';
import { ImCheckboxChecked } from 'react-icons/im';
import { loginSuccess } from '../../utils/auth_api_util';
import { DEMO_CREDENTIALS } from '../../utils/credentials_api_testing';

const SessionForm = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const store = useSelector((state) => state);
    const dispatch = useDispatch();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailCaption, setEmailCaption] = useState('deactivated');
    const [passwordCaption, setPasswordCaption] = useState('deactivated');

    const currentPath = location.pathname;
    const sessionErrorText = store.errors.session;
    const authActionText = currentPath === '/login' ? 'Sign In' : 'Sign Up';

    const handleBlur = (fieldName) => (e) => {
        e.preventDefault();

        if (fieldName === 'email') {
            if (email === '' || !email.includes('@')) {
                setEmailCaption('active');
            } else {
                setEmailCaption('deactivated');
            }
        } else if (fieldName === 'password') {
            if (password === '' || password.length < 6) {
                setPasswordCaption('active');
            } else {
                setPasswordCaption('deactivated');
            }
        }
    };

    const handleRedirect = (e) => {
        e.preventDefault();

        currentPath === '/login' ? navigate('/signup') : navigate('/login');
        dispatch(removeErrors());
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (currentPath === '/signup') {
            dispatch(signUpIntentionalError());
        } else {
            dispatch(loginSuccess({ email, password })).then(() => navigate('/profiles'));
        }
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
        if (sessionErrorText && currentPath === '/login') {
            return (
                <section className='session-error'>
                    Sorry, the email or password you entered was not recognized. Please try again or
                    <span id='form-redirect' onClick={handleRedirect}>
                        <u>create a new account.</u>
                    </span>
                </section>
            );
        } else if (sessionErrorText && currentPath == '/signup') {
            return (
                <section className='session-error'>
                    Sorry, signing up is not available at this moment. Please check out our demo.
                </section>
            );
        } else {
            return '';
        }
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
                        <div className={`form-group ${emailCaption === 'deactivated' ? '' : emailCaption}`}>
                            <input
                                type="text"
                                value={email}
                                onChange={onChangeHandlerInput(setEmail)}
                                onBlur={handleBlur('email')}
                                required
                            />
                            <label>Email</label>
                        </div>
                        <p className={emailCaption}>Please enter a valid email</p>
                    </div>

                    <div className='form-group-container'>
                        <div className={`form-group ${passwordCaption === 'deactivated' ? '' : passwordCaption}`}>
                            <input
                                type="password"
                                value={password}
                                onChange={onChangeHandlerInput(setPassword)}
                                onBlur={handleBlur('password')}
                                required
                            />
                            <label>Password</label>
                        </div>
                        <p className={passwordCaption}>
                            Your password must be at least 6 characters long
                        </p>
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
