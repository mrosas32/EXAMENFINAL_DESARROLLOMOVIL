import React from 'react';
import { render } from '@testing-library/react';
import App from './App';
import { act } from 'react';

jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(() => ({})),
  onAuthStateChanged: jest.fn((auth, callback) => {
    callback(null);
    return jest.fn();
  }),
  signOut: jest.fn(() => Promise.resolve()),
}));

test('renders without crashing', async () => {
  await act(async () => {
    const { baseElement } = render(<App />);
    expect(baseElement).toBeDefined();
  });
});