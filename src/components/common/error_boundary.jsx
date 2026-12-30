import React from 'react';
import '../../../assets/stylesheets/error_boundary.scss';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
        this.handleReset = this.handleReset.bind(this);
        this.handleReload = this.handleReload.bind(this);
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        if (this.props.onError) {
            this.props.onError(error, errorInfo);
        }
    }

    handleReset() {
        this.setState({ hasError: false, error: null });
        if (this.props.onReset) {
            this.props.onReset();
        }
    }

    handleReload() {
        window.location.assign('/browse');
    }

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }

            return (
                <main className='error-boundary-screen' role='alert'>
                    <div className='error-boundary-card'>
                        <h1 className='error-boundary-title'>Something went wrong</h1>
                        <p className='error-boundary-message'>
                            We ran into an unexpected problem displaying this page. You can try
                            recovering or return to Browse.
                        </p>
                        <div className='error-boundary-actions'>
                            <button
                                type='button'
                                className='error-boundary-button error-boundary-button--primary'
                                onClick={this.handleReset}
                            >
                                Try Again
                            </button>
                            <button
                                type='button'
                                className='error-boundary-button error-boundary-button--secondary'
                                onClick={this.handleReload}
                            >
                                Back to Browse
                            </button>
                        </div>
                    </div>
                </main>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
