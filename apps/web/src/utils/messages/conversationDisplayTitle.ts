import type { Conversation } from '@forum/shared';

export function conversationDisplayTitle(
  conversation: Conversation,
  currentUserId: number | null,
) {
  if (conversation.kind === 'direct') {
    const otherParticipant = conversation.participants.find(
      (participant) => participant.id !== currentUserId,
    );

    return otherParticipant?.username ?? conversation.title ?? 'Direct message';
  }

  if (conversation.title?.trim()) {
    return conversation.title;
  }

  return conversation.participants
    .filter((participant) => participant.id !== currentUserId)
    .map((participant) => participant.username)
    .join(', ');
}
