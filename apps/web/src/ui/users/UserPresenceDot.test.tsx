import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { UserPresenceDot } from './UserPresenceDot';

describe('UserPresenceDot', () => {
  it('renders Online label when online', () => {
    render(<UserPresenceDot online={true} />);

    expect(screen.getByLabelText('Online')).toBeInTheDocument();
  });

  it('renders Offline label when offline', () => {
    render(<UserPresenceDot online={false} />);

    expect(screen.getByLabelText('Offline')).toBeInTheDocument();
  });

  it('applies online style', () => {
    render(<UserPresenceDot online={true} />);

    expect(screen.getByLabelText('Online')).toHaveClass('bg-emerald-500');
  });

  it('applies offline style', () => {
    render(<UserPresenceDot online={false} />);

    expect(screen.getByLabelText('Offline')).toHaveClass('bg-zinc-400');
  });

  it('applies medium size variant', () => {
    render(<UserPresenceDot online={true} size="md" />);

    expect(screen.getByLabelText('Online')).toHaveClass('h-2.5');
  });
});
