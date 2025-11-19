import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

describe('App Component', () => {
  test('renders DevOps React App title', () => {
    render(<App />);
    const titleElement = screen.getByText(/DevOps React App/i);
    expect(titleElement).toBeInTheDocument();
  });

  test('counter increments correctly', () => {
    render(<App />);
    const button = screen.getByText(/Increment/i);
    fireEvent.click(button);
    expect(screen.getByText(/Counter: 1/i)).toBeInTheDocument();
  });

  test('reset button works', () => {
    render(<App />);
    const incrementBtn = screen.getByText(/Increment/i);
    const resetBtn = screen.getByText(/Reset/i);

    fireEvent.click(incrementBtn);
    fireEvent.click(incrementBtn);
    fireEvent.click(resetBtn);

    expect(screen.getByText(/Counter: 0/i)).toBeInTheDocument();
  });
});
