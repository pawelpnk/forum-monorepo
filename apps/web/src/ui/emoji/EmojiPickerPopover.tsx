import { lazy, Suspense } from 'react';
import type {
  EmojiClickData,
  Props as EmojiPickerProps,
} from 'emoji-picker-react';
import {
  popoverClass,
  loadingClass,
} from '../../styles/ui/emoji/EmojiPickerPopover';

type Props = {
  onEmojiSelect: (emoji: string) => void;
};

const EmojiPicker = lazy(() => import('emoji-picker-react'));

const pickerTheme = 'auto' as EmojiPickerProps['theme'];
const pickerEmojiStyle = 'native' as EmojiPickerProps['emojiStyle'];
const pickerWidth = 'min(100%, calc(100vw - 1rem))';
const pickerHeight = 360;
const LOADING_EMOJI_LABEL = 'Loading emoji…';

export function EmojiPickerPopover({ onEmojiSelect }: Props) {
  function handleEmojiClick(emojiData: EmojiClickData) {
    onEmojiSelect(emojiData.emoji);
  }

  return (
    <div className={popoverClass}>
      <Suspense
        fallback={<div className={loadingClass}>{LOADING_EMOJI_LABEL}</div>}
      >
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
