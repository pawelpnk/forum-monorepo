import { describe, expect, it } from 'vitest';
import { insertTextAtCursor } from './insertTextAtCursor';

describe('insertTextAtCursor', () => {
  it('inserts text at the beginning', () => {
    const result = insertTextAtCursor({
      value: 'world',
      textToInsert: 'Hello ',
      selectionStart: 0,
      selectionEnd: 0,
    });

    expect(result).toEqual({
      value: 'Hello world',
      nextCursorPosition: 6,
    });
  });

  it('inserts text in the middle', () => {
    const result = insertTextAtCursor({
      value: 'Hello world',
      textToInsert: 'kind ',
      selectionStart: 6,
      selectionEnd: 6,
    });

    expect(result).toEqual({
      value: 'Hello kind world',
      nextCursorPosition: 11,
    });
  });

  it('inserts text at the end', () => {
    const result = insertTextAtCursor({
      value: 'Hello',
      textToInsert: ' world',
      selectionStart: 5,
      selectionEnd: 5,
    });

    expect(result).toEqual({
      value: 'Hello world',
      nextCursorPosition: 11,
    });
  });

  it('replaces a selected range', () => {
    const result = insertTextAtCursor({
      value: 'Hello wide world',
      textToInsert: 'small',
      selectionStart: 6,
      selectionEnd: 10,
    });

    expect(result).toEqual({
      value: 'Hello small world',
      nextCursorPosition: 11,
    });
  });

  it('handles unicode emoji', () => {
    const result = insertTextAtCursor({
      value: 'Hello world',
      textToInsert: '😂 ',
      selectionStart: 6,
      selectionEnd: 6,
    });

    expect(result).toEqual({
      value: 'Hello 😂 world',
      nextCursorPosition: 9,
    });
  });
});
