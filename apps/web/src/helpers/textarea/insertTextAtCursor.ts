export type InsertTextAtCursorOptions = {
  value: string;
  textToInsert: string;
  selectionStart: number;
  selectionEnd: number;
};

export type InsertTextAtCursorResult = {
  value: string;
  nextCursorPosition: number;
};

export function insertTextAtCursor({
  value,
  textToInsert,
  selectionStart,
  selectionEnd,
}: InsertTextAtCursorOptions): InsertTextAtCursorResult {
  const beforeSelection = value.slice(0, selectionStart);
  const afterSelection = value.slice(selectionEnd);
  const nextValue = `${beforeSelection}${textToInsert}${afterSelection}`;

  return {
    value: nextValue,
    nextCursorPosition: beforeSelection.length + textToInsert.length,
  };
}
