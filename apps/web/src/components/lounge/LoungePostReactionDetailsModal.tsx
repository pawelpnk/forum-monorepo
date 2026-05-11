import { useLoungePostReactionDetails } from '../../hooks/queries/lounge/useLoungePostReactionDetails';
import { ReactionDetailsModal } from '../reactions/ReactionDetailsModal';

type Props = {
  loungePostId: number;
  open: boolean;
  onClose: () => void;
};

export function LoungePostReactionDetailsModal({
  loungePostId,
  open,
  onClose,
}: Props) {
  const { data, isLoading, error } = useLoungePostReactionDetails(
    loungePostId,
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
