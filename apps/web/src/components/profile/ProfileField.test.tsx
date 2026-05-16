import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProfileField } from './ProfileField';

describe('ProfileField', () => {
  it('renders label and value', () => {
    render(<ProfileField label="Username" value="tester" />);

    expect(screen.getByText('Username')).toBeInTheDocument();
    expect(screen.getByText('tester')).toBeInTheDocument();
  });
});
