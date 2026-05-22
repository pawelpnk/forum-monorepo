import { describe, expect, it } from 'vitest';
import { mergeById } from './mergeById';

type Item = {
  id: number;
  value: string;
};

describe('mergeById', () => {
  it('merges two arrays', () => {
    expect(
      mergeById<Item>([{ id: 1, value: 'one' }], [{ id: 2, value: 'two' }]),
    ).toEqual([
      { id: 1, value: 'one' },
      { id: 2, value: 'two' },
    ]);
  });

  it('removes duplicates by id', () => {
    const result = mergeById<Item>(
      [{ id: 1, value: 'left' }],
      [{ id: 1, value: 'right' }],
    );

    expect(result).toHaveLength(1);
  });

  it('lets the right side win duplicate ids', () => {
    const result = mergeById<Item>(
      [{ id: 1, value: 'left' }],
      [{ id: 1, value: 'right' }],
    );

    expect(result).toEqual([{ id: 1, value: 'right' }]);
  });

  it('sorts by id ascending', () => {
    expect(
      mergeById<Item>(
        [
          { id: 5, value: 'five' },
          { id: 1, value: 'one' },
        ],
        [{ id: 3, value: 'three' }],
      ),
    ).toEqual([
      { id: 1, value: 'one' },
      { id: 3, value: 'three' },
      { id: 5, value: 'five' },
    ]);
  });

  it('handles empty arrays', () => {
    expect(mergeById<Item>([], [])).toEqual([]);
    expect(mergeById<Item>([{ id: 1, value: 'one' }], [])).toEqual([
      { id: 1, value: 'one' },
    ]);
    expect(mergeById<Item>([], [{ id: 2, value: 'two' }])).toEqual([
      { id: 2, value: 'two' },
    ]);
  });
});
