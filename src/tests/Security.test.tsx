import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../App';
import { getAuth } from 'firebase/auth';

jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(),
  onAuthStateChanged: jest.fn((auth, callback) => {
    callback(null); 
    return jest.fn();
  }),
  signOut: jest.fn()
}));

describe('Seguridad de la Aplicación', () => {
  it('no debe permitir acceso a /home si el usuario no está autenticado', () => {
    (getAuth as jest.Mock).mockReturnValue({ currentUser: null });
    
    render(<App />);
    
    const loginTitle = screen.queryByText(/Bienvenido/i);
    expect(loginTitle).toBeInTheDocument();
    
    const homeContent = screen.queryByText(/Mis Eventos/i);
    expect(homeContent).not.toBeInTheDocument();
  });
});