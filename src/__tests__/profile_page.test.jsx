import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/auth_slice';
import ProfilePage from '../components/profile/profile_page';

const buildTestStore = (profiles) =>
    configureStore({
        reducer: {
            entities: () => ({
                profiles,
                programs: [{ id: 1, title: 'Naruto' }],
                genres: [{ id: 1, name: 'Action' }],
            }),
            ui: () => ({
                profileManagerOverlay: null,
            }),
            auth: authReducer,
        },
    });

describe('ProfilePage', () => {
    beforeEach(() => {
        jest.useFakeTimers();
    });

    afterEach(() => {
        act(() => {
            jest.runOnlyPendingTimers();
        });
        jest.useRealTimers();
    });

    test('renders profiles in order from first to last created', () => {
        const store = buildTestStore([
            { id: 10, name: 'Goku', created_at: '2025-01-01T10:00:00Z' },
            { id: 11, name: 'Luffy', created_at: '2025-01-02T10:00:00Z' },
        ]);

        render(
            <Provider store={store}>
                <MemoryRouter initialEntries={['/profiles']}>
                    <ProfilePage />
                </MemoryRouter>
            </Provider>
        );

        const renderedNames = screen
            .getAllByText(/Goku|Luffy/)
            .map((el) => el.textContent);

        expect(renderedNames).toEqual(['Goku', 'Luffy']);
    });

    test('blocks adding a 4th profile and displays the alert overlay notice', () => {
        const store = buildTestStore([
            { id: 1, name: 'Goku', created_at: '2025-01-01T10:00:00Z' },
            { id: 2, name: 'Luffy', created_at: '2025-01-02T10:00:00Z' },
            { id: 3, name: 'Naruto', created_at: '2025-01-03T10:00:00Z' },
        ]);

        render(
            <Provider store={store}>
                <MemoryRouter initialEntries={['/profiles']}>
                    <ProfilePage />
                </MemoryRouter>
            </Provider>
        );

        act(() => {
            fireEvent.click(screen.getByText('Add Profile'));
        });

        expect(screen.getByRole('alert')).toHaveTextContent(
            /maximum of 3 profiles reached/i
        );
    });
});
