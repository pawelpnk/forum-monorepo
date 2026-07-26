import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BodyWithMentions } from './BodyWithMentions';

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    className,
    params,
  }: {
    children: ReactNode;
    className?: string;
    params: { username: string };
  }) => (
    <a href={`/users/${params.username}`} className={className}>
      {children}
    </a>
  ),
}));

describe('BodyWithMentions', () => {
  it('highlights active mention', () => {
    render(
      <BodyWithMentions
        body="Hello @alice"
        mentionedUsers={[{ id: 1, username: 'alice' }]}
      />,
    );

    expect(screen.getByText('@alice')).toHaveClass('text-sky-700');
    expect(screen.getByRole('link', { name: '@alice' })).toHaveAttribute(
      'href',
      '/users/alice',
    );
  });

  it('does not highlight unknown mention', () => {
    const { container } = render(
      <BodyWithMentions body="Hello @ghost" mentionedUsers={[]} />,
    );

    expect(container).toHaveTextContent('Hello @ghost');
    expect(screen.getByText('@ghost')).not.toHaveClass('text-sky-700');
  });

  it('does not highlight ignored mention when not included', () => {
    const { container } = render(
      <BodyWithMentions
        body="Hello @author"
        mentionedUsers={[{ id: 2, username: 'alice' }]}
      />,
    );

    expect(container).toHaveTextContent('Hello @author');
    expect(screen.getByText('@author')).not.toHaveClass('text-sky-700');
  });

  it('preserves normal text', () => {
    render(
      <BodyWithMentions body="Welcome to the thread." mentionedUsers={[]} />,
    );

    expect(screen.getByText('Welcome to the thread.')).toBeInTheDocument();
  });

  it('preserves line breaks and repeated active mentions', () => {
    const { container } = render(
      <BodyWithMentions
        body={`Hi @alice\nThanks @alice`}
        mentionedUsers={[{ id: 1, username: 'alice' }]}
      />,
    );

    expect(container.firstChild).toHaveClass('whitespace-pre-wrap');
    expect(container).toHaveTextContent('Hi @alice Thanks @alice');
    expect(screen.getAllByText('@alice')).toHaveLength(2);
  });
});
