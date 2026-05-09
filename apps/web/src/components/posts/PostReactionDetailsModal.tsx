import { usePostReactionDetails } from '../../hooks/queries/posts/usePostReactionDetails';
import { ReactionDetailsModal } from '../reactions/ReactionDetailsModal';

type Props = {
  topicId: number;
  postId: number;
  open: boolean;
  onClose: () => void;
};

export function PostReactionDetailsModal({
  topicId,
  postId,
  open,
  onClose,
}: Props) {
  const { data, isLoading, error } = usePostReactionDetails(
    topicId,
    postId,
    open,
  );

  if (!open) return null;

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
