import {
  useRef,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { joinClasses } from '../../helpers/joinClasses';
import { touchButtonClass } from '../../styles/games/GameTouchControlButton';

type Props = {
  ariaLabel: string;
  children: ReactNode;
  className?: string;
  onAction: () => void;
  title: string;
};

export function GameTouchControlButton({
  ariaLabel,
  children,
  className,
  onAction,
  title,
}: Props) {
  const handledPointerRef = useRef(false);

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    handledPointerRef.current = true;
    event.preventDefault();
    onAction();
  }

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();

    if (handledPointerRef.current) {
      handledPointerRef.current = false;
      return;
    }

    onAction();
  }

  return (
    <button
      aria-label={ariaLabel}
      className={joinClasses(touchButtonClass, className)}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      title={title}
      type="button"
    >
      {children}
    </button>
  );
}
