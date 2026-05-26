import { useCallback, useRef } from 'react';
import type { RefObject } from 'react';
import { insertTextAtCursor } from '../../../helpers/textarea/insertTextAtCursor';

type Options = {
  value: string;
  onChange: (value: string) => void;
};

type Result = {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  insertEmoji: (emoji: string) => void;
};

export function useEmojiTextarea({ value, onChange }: Options): Result {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const insertEmoji = useCallback(
    (emoji: string) => {
      const textarea = textareaRef.current;
      const selectionStart = textarea?.selectionStart ?? value.length;
      const selectionEnd = textarea?.selectionEnd ?? value.length;
      const result = insertTextAtCursor({
        value,
        textToInsert: emoji,
        selectionStart,
        selectionEnd,
      });

      onChange(result.value);

      const restoreCursor = () => {
        textarea?.focus();
        textarea?.setSelectionRange(
          result.nextCursorPosition,
          result.nextCursorPosition,
        );
      };

      if (window.requestAnimationFrame) {
        window.requestAnimationFrame(restoreCursor);
      } else {
        window.setTimeout(restoreCursor, 0);
      }
    },
    [onChange, value],
  );

  return {
    textareaRef,
    insertEmoji,
  };
}
