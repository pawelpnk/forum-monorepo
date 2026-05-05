import { describe, expect, it } from 'vitest';
import { splitPostBodyWithMentions } from './splitPostBodyWithMentions';

describe('splitPostBodyWithMentions', () => {
  it('detects valid mention', () => {
    expect(
      splitPostBodyWithMentions('Hello @alice', [{ id: 1, username: 'alice' }]),
    ).toEqual([
      { text: 'Hello ', isMention: false },
      { text: '@alice', isMention: true },
    ]);
  });

  it('ignores unknown mention', () => {
    expect(splitPostBodyWithMentions('Hello @ghost', [])).toEqual([
      { text: 'Hello ', isMention: false },
      { text: '@ghost', isMention: false },
    ]);
  });

  it('handles multiple mentions', () => {
    expect(
      splitPostBodyWithMentions('Hi @alice and @bob', [
        { id: 1, username: 'alice' },
        { id: 2, username: 'bob' },
      ]),
    ).toEqual([
      { text: 'Hi ', isMention: false },
      { text: '@alice', isMention: true },
      { text: ' and ', isMention: false },
      { text: '@bob', isMention: true },
    ]);
  });

  it('handles no mentions', () => {
    expect(splitPostBodyWithMentions('Welcome to the thread.', [])).toEqual([
      { text: 'Welcome to the thread.', isMention: false },
    ]);
  });

  it('handles duplicate mentions', () => {
    expect(
      splitPostBodyWithMentions('@alice says hi to @alice', [
        { id: 1, username: 'alice' },
      ]),
    ).toEqual([
      { text: '@alice', isMention: true },
      { text: ' says hi to ', isMention: false },
      { text: '@alice', isMention: true },
    ]);
  });

  it('handles text before and after mentions', () => {
    expect(
      splitPostBodyWithMentions('Before @alice after', [
        { id: 1, username: 'alice' },
      ]),
    ).toEqual([
      { text: 'Before ', isMention: false },
      { text: '@alice', isMention: true },
      { text: ' after', isMention: false },
    ]);
  });
});
