import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders dashboard hero copy', () => {
  render(<App />);
  const heading = screen.getByRole('heading', { level: 1, name: /Artlion/i });
  expect(heading).toBeInTheDocument();
});
