import { lazy, Suspense } from 'react';
import type {
  EmojiClickData,
  Props as EmojiPickerProps,
} from 'emoji-picker-react';

type Props = {
  onEmojiSelect: (emoji: string) => void;
};

const EmojiPicker = lazy(() => import('emoji-picker-react'));

const popoverClass =
  'w-full max-w-[calc(100vw-1rem)] rounded-xl border border-zinc-200 bg-white p-2 shadow-xl shadow-zinc-950/10 dark:border-zinc-800 dark:bg-zinc-950';

const loadingClass = 'px-4 py-3 text-sm text-zinc-500 dark:text-zinc-400';

const pickerTheme = 'auto' as EmojiPickerProps['theme'];
const pickerEmojiStyle = 'native' as EmojiPickerProps['emojiStyle'];
const pickerWidth = 'min(100%, calc(100vw - 1rem))';
const pickerHeight = 360;

export function EmojiPickerPopover({ onEmojiSelect }: Props) {
  function handleEmojiClick(emojiData: EmojiClickData) {
    onEmojiSelect(emojiData.emoji);
  }

  return (
    <div className={popoverClass}>
      <Suspense fallback={<div className={loadingClass}>Loading emoji…</div>}>
        <EmojiPicker
          emojiStyle={pickerEmojiStyle}
          height={pickerHeight}
          lazyLoadEmojis
          onEmojiClick={handleEmojiClick}
          previewConfig={{ showPreview: false }}
          searchDisabled={false}
          theme={pickerTheme}
          width={pickerWidth}
        />
      </Suspense>
    </div>
  );
}
