import { useEffect, useRef, useState } from 'react';
import { EmojiPickerPopover } from './EmojiPickerPopover';

type Props = {
  disabled?: boolean;
  onEmojiSelect: (emoji: string) => void;
};

const wrapperClass = 'relative inline-flex shrink-0';

const triggerClass = `inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-300 
  bg-white text-base leading-none text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed 
  disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800`;

const popoverWrapperClass =
  'absolute bottom-full left-0 z-50 mb-2 w-[min(22rem,calc(100vw-2rem))]';

export function EmojiPickerButton({ disabled = false, onEmojiSelect }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (wrapperRef.current?.contains(target)) return;

      setIsOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  function togglePopover() {
    setIsOpen((current) => !current);
  }

  function handleEmojiSelect(emoji: string) {
    onEmojiSelect(emoji);
    setIsOpen(false);
  }

  return (
    <div ref={wrapperRef} className={wrapperClass}>
      <button
        aria-expanded={isOpen}
        aria-label="Add emoji"
        className={triggerClass}
        disabled={disabled}
        onClick={togglePopover}
        type="button"
      >
        🙂
      </button>

      {isOpen && (
        <div className={popoverWrapperClass}>
          <EmojiPickerPopover onEmojiSelect={handleEmojiSelect} />
        </div>
      )}
    </div>
  );
}
