import React from 'react';
import { render } from '@testing-library/react';
import EventDetail from '../pages/EventDetail';
import { createMemoryHistory } from 'history';
import { Router } from 'react-router-dom';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useParams: () => ({ id: '1' }),
}));

jest.mock('../utils/mockData', () => ({
  obtenerPanoramas: jest.fn(() => Promise.resolve([]))
}));

describe('Página de Detalle del Evento', () => {
  it('debe renderizar el componente sin errores', () => {
    const history = createMemoryHistory();
    const { baseElement } = render(
      <Router history={history}>
        <EventDetail />
      </Router>
    );
    expect(baseElement).toBeDefined();
  });
});