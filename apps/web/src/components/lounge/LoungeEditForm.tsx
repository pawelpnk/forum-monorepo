import type { ChangeEvent } from 'react';
import { useEmojiTextarea } from '../../hooks/ui/emoji/useEmojiTextarea';
import { EmojiPickerButton } from '../../ui/emoji/EmojiPickerButton';
import { Button } from '../../ui/primitives/button/Button';
import { Textarea } from '../../ui/primitives/textarea/Textarea';
import {
  editFormClass,
  editToolsClass,
  editFooterClass,
} from '../../styles/lounge/LoungeEditForm';

type Props = {
  ariaLabel: string;
  body: string;
  isPending: boolean;
  onBodyChange: (body: string) => void;
  onCancel: () => void;
  onSave: () => void;
};

const SAVING_LABEL = 'Saving...';
const SAVE_LABEL = 'Save';
const CANCEL_LABEL = 'Cancel';

export function LoungeEditForm({
  ariaLabel,
  body,
  isPending,
  onBodyChange,
  onCancel,
  onSave,
}: Props) {
  const { textareaRef, insertEmoji } = useEmojiTextarea({
    value: body,
    onChange: onBodyChange,
  });
  const saveDisabled = isPending || body.trim().length === 0;
  const saveButtonLabel = isPending ? SAVING_LABEL : SAVE_LABEL;

  function changeBody(event: ChangeEvent<HTMLTextAreaElement>) {
    onBodyChange(event.target.value);
  }

  return (
    <div className={editFormClass}>
      <Textarea
        ref={textareaRef}
        aria-label={ariaLabel}
        value={body}
        onChange={changeBody}
        disabled={isPending}
      />

      <div className={editToolsClass}>
        <EmojiPickerButton disabled={isPending} onEmojiSelect={insertEmoji} />
      </div>

      <div className={editFooterClass}>
        <Button
          variant="secondary"
          size="sm"
          onClick={onCancel}
          disabled={isPending}
        >
          {CANCEL_LABEL}
        </Button>
        <Button size="sm" onClick={onSave} disabled={saveDisabled}>
          {saveButtonLabel}
        </Button>
      </div>
    </div>
  );
}
