import { useLoungeReplyReactionDetails } from '../../hooks/queries/lounge/useLoungeReplyReactionDetails';
import { ReactionDetailsModal } from '../reactions/ReactionDetailsModal';

type Props = {
  loungePostId: number;
  replyId: number;
  open: boolean;
  onClose: () => void;
};

export function LoungeReplyReactionDetailsModal({
  loungePostId,
  replyId,
  open,
  onClose,
}: Props) {
  const { data, isLoading, error } = useLoungeReplyReactionDetails(
    loungePostId,
    replyId,
    open,
  );

  return (
    <ReactionDetailsModal
      open={open}
      onClose={onClose}
      title="Reactions"
      data={data}
      isLoading={isLoading}
      error={error}
    />
  );
}
