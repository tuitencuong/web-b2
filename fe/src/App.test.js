import { act, render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    statusText: 'OK',
    json: async () => [],
  });
});

afterEach(() => {
  jest.resetAllMocks();
});

test('renders top bar name', async () => {
  await act(async () => {
    render(<App />);
    await Promise.resolve();
  });
  expect(screen.getByText(/Dang Cuong/i)).toBeInTheDocument();
});
