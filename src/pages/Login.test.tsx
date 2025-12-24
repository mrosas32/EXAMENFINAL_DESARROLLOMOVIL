import React from 'react';
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import Login from './Login';

expect.extend(toHaveNoViolations);

jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(() => ({})),
  onAuthStateChanged: jest.fn(() => jest.fn()),
  signInWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(() => Promise.resolve()),
}));

jest.mock('react-router-dom', () => ({
  useHistory: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));

jest.mock('@ionic/react', () => ({
  ...jest.requireActual('@ionic/react'),
  useIonLoading: () => [jest.fn(), jest.fn()],
  useIonAlert: () => [jest.fn()],
  useIonToast: () => [jest.fn()],
}));

describe('Página de Login', () => {
  it('no debe tener violaciones de accesibilidad', async () => {
    const { container } = render(<Login />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('debe mostrar los campos de correo y contraseña', () => {
    const { getByPlaceholderText, getByText } = render(<Login />);

    expect(getByPlaceholderText('ejemplo@ipss.cl')).toBeInTheDocument();
    expect(getByPlaceholderText('Mínimo 6 caracteres')).toBeInTheDocument();
    expect(getByText('Iniciar Sesión')).toBeInTheDocument();
  });
});