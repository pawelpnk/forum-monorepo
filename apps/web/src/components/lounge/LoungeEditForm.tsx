import { useEmojiTextarea } from '../../hooks/ui/emoji/useEmojiTextarea';
import { EmojiPickerButton } from '../../ui/emoji/EmojiPickerButton';
import { Button } from '../../ui/primitives/button/Button';
import { Textarea } from '../../ui/primitives/textarea/Textarea';

type Props = {
  ariaLabel: string;
  body: string;
  isPending: boolean;
  onBodyChange: (body: string) => void;
  onCancel: () => void;
  onSave: () => void;
};

const editFormClass = 'mt-4 space-y-3';

const editToolsClass = 'flex items-center justify-end';

const editFooterClass = 'flex items-center justify-end gap-2';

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

  return (
    <div className={editFormClass}>
      <Textarea
        ref={textareaRef}
        aria-label={ariaLabel}
        value={body}
        onChange={(event) => onBodyChange(event.target.value)}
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
          Cancel
        </Button>
        <Button
          size="sm"
          onClick={onSave}
          disabled={isPending || body.trim().length === 0}
        >
          {isPending ? 'Saving...' : 'Save'}
        </Button>
      </div>
    </div>
  );
}
