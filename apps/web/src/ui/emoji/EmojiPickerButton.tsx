import {
  type CSSProperties,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { EmojiPickerPopover } from './EmojiPickerPopover';
import {
  wrapperClass,
  triggerClass,
  popoverWrapperClass,
} from '../../styles/ui/emoji/EmojiPickerButton';

type Props = {
  disabled?: boolean;
  onEmojiSelect: (emoji: string) => void;
};

const desktopPopoverQuery = '(min-width: 640px)';
const mobileViewportMargin = 8;
const mobilePopoverGap = 8;
const estimatedPopoverHeight = 378;
const ADD_EMOJI_LABEL = 'Add emoji';

function isDesktopPopoverViewport() {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia(desktopPopoverQuery).matches
  );
}

function getMobilePopoverStyle(wrapper: HTMLDivElement): CSSProperties {
  const rect = wrapper.getBoundingClientRect();
  const viewportHeight = window.innerHeight;
  const spaceAbove = rect.top - mobileViewportMargin - mobilePopoverGap;
  const spaceBelow =
    viewportHeight - rect.bottom - mobileViewportMargin - mobilePopoverGap;
  const style: CSSProperties = {
    left: mobileViewportMargin,
    right: mobileViewportMargin,
  };

  if (spaceAbove >= estimatedPopoverHeight || spaceAbove >= spaceBelow) {
    style.bottom = Math.max(
      mobileViewportMargin,
      viewportHeight - rect.top + mobilePopoverGap,
    );
    return style;
  }

  style.top = Math.max(
    mobileViewportMargin,
    Math.min(
      rect.bottom + mobilePopoverGap,
      viewportHeight - mobileViewportMargin - estimatedPopoverHeight,
    ),
  );

  return style;
}

export function EmojiPickerButton({ disabled = false, onEmojiSelect }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [mobilePopoverStyle, setMobilePopoverStyle] = useState<
    CSSProperties | undefined
  >();
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (!isOpen) return;

    function updatePopoverStyle() {
      const wrapper = wrapperRef.current;

      if (!wrapper || isDesktopPopoverViewport()) {
        setMobilePopoverStyle(undefined);
        return;
      }

      setMobilePopoverStyle(getMobilePopoverStyle(wrapper));
    }

    updatePopoverStyle();

    window.addEventListener('resize', updatePopoverStyle);
    window.addEventListener('scroll', updatePopoverStyle, true);

    return () => {
      window.removeEventListener('resize', updatePopoverStyle);
      window.removeEventListener('scroll', updatePopoverStyle, true);
    };
  }, [isOpen]);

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
        aria-label={ADD_EMOJI_LABEL}
        className={triggerClass}
        disabled={disabled}
        onClick={togglePopover}
        type="button"
      >
        🙂
      </button>

      {isOpen && (
        <div className={popoverWrapperClass} style={mobilePopoverStyle}>
          <EmojiPickerPopover onEmojiSelect={handleEmojiSelect} />
        </div>
      )}
    </div>
  );
}
