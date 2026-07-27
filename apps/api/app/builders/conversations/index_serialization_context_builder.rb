module Conversations
  class IndexSerializationContextBuilder
    def initialize(conversations:, current_user:)
      @conversations = conversations
      @current_user = current_user
    end

    def call
      {
        unread_counts_by_conversation_id: unread_counts_by_conversation_id,
        heart_counts_by_message_id: heart_counts_by_message_id,
        hearted_message_ids_by_current_user: hearted_message_ids_by_current_user,
        read_receipts_by_message_id: read_receipts_by_message_id
      }
    end

    private

    attr_reader :conversations, :current_user

    def conversation_ids
      @conversation_ids ||= conversations.map(&:id)
    end

    def last_messages
      @last_messages ||= conversations.filter_map(&:last_message)
    end

    def last_message_ids
      @last_message_ids ||= last_messages.map(&:id)
    end

    def unread_counts_by_conversation_id
      Conversations::UnreadCountsQuery.new(
        conversation_ids: conversation_ids,
        current_user: current_user
      ).call
    end

    def heart_counts_by_message_id
      Conversations::LastMessageHeartCountsQuery.new(message_ids: last_message_ids).call
    end

    def hearted_message_ids_by_current_user
      Conversations::CurrentUserHeartedMessageIdsQuery.new(
        message_ids: last_message_ids,
        current_user: current_user
      ).call
    end

    def read_receipts_by_message_id
      conversations.each_with_object({}) do |conversation, receipts|
        message = conversation.last_message
        next unless message

        receipts[message.id] = read_receipts_for(conversation, message)
      end
    end

    def read_receipts_for(conversation, message)
      memberships = memberships_for(conversation)

      read_memberships, unread_memberships = memberships.partition do |membership|
        message_author?(message, membership) || membership_read_message?(message, membership)
      end

      {
        read_by: user_payloads(read_memberships),
        unread_by: user_payloads(unread_memberships)
      }
    end

    def memberships_for(conversation)
      if conversation.association(:conversation_memberships).loaded?
        conversation.conversation_memberships.to_a
      else
        conversation.conversation_memberships.includes(:user).to_a
      end
    end

    def message_author?(message, membership)
      membership.user_id == message.user_id
    end

    def membership_read_message?(message, membership)
      membership.last_read_message_id.present? && membership.last_read_message_id >= message.id
    end

    def user_payloads(memberships)
      memberships.map do |membership|
        {
          id: membership.user.id,
          username: membership.user.username
        }
      end
    end
  end
end
