import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TopicCreationLimitNotice } from './TopicCreationLimitNotice';

describe('TopicCreationLimitNotice', () => {
  it('renders unlimited admin message when unlimited is true', () => {
    render(
      <TopicCreationLimitNotice
        limit={{
          limit: null,
          used: null,
          remaining: null,
          unlimited: true,
        }}
      />,
    );

    expect(screen.getByText('Admin mode')).toBeInTheDocument();
    expect(
      screen.getByText('You can create unlimited topics.'),
    ).toBeInTheDocument();
  });

  it('renders remaining count when remaining is 1', () => {
    render(
      <TopicCreationLimitNotice
        limit={{
          limit: 3,
          used: 2,
          remaining: 1,
          unlimited: false,
        }}
      />,
    );

    expect(screen.getByText('Daily topic limit')).toBeInTheDocument();
    expect(
      screen.getByText('You can create 1 more topic today.'),
    ).toBeInTheDocument();
  });

  it('renders plural topics when remaining is more than 1', () => {
    render(
      <TopicCreationLimitNotice
        limit={{
          limit: 3,
          used: 1,
          remaining: 2,
          unlimited: false,
        }}
      />,
    );

    expect(
      screen.getByText('You can create 2 more topics today.'),
    ).toBeInTheDocument();
  });

  it('renders daily limit reached message when remaining is 0', () => {
    render(
      <TopicCreationLimitNotice
        limit={{
          limit: 3,
          used: 3,
          remaining: 0,
          unlimited: false,
        }}
      />,
    );

    expect(screen.getByText('Daily topic limit reached')).toBeInTheDocument();
    expect(
      screen.getByText(
        'You have used all 3 topics available today. Come back tomorrow.',
      ),
    ).toBeInTheDocument();
  });
});
