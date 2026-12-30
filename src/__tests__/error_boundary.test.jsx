import React, { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ErrorBoundary from '../components/common/error_boundary';

const BuggyWidget = ({ shouldThrow }) => {
    if (shouldThrow) {
        throw new Error('Simulated render crash');
    }
    return <div>Healthy Content</div>;
};

describe('ErrorBoundary', () => {
    let consoleErrorSpy;

    beforeEach(() => {
        consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => { });
    });

    afterEach(() => {
        consoleErrorSpy.mockRestore();
    });

    test('renders children normally when no error is thrown', () => {
        render(
            <ErrorBoundary>
                <BuggyWidget shouldThrow={false} />
            </ErrorBoundary>
        );

        expect(screen.getByText('Healthy Content')).toBeInTheDocument();
    });

    test('catches render errors, shows fallback UI, and recovers on Try Again', async () => {
        const user = userEvent.setup();

        const Harness = () => {
            const [shouldThrow, setShouldThrow] = useState(true);
            return (
                <ErrorBoundary onReset={() => setShouldThrow(false)}>
                    <BuggyWidget shouldThrow={shouldThrow} />
                </ErrorBoundary>
            );
        };

        render(<Harness />);

        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: /try again/i }));

        expect(screen.getByText('Healthy Content')).toBeInTheDocument();
    });
});
