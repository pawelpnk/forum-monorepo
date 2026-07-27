module Messaging
  class Broadcaster
    def self.message_created(message)
      ConversationChannel.broadcast_to(
        message.conversation,
        {
          event: 'message_created',
          conversation_id: message.conversation_id,
          message: MessageBlueprint.render_as_hash(message, current_user: nil)
        }
      )
    end

    def self.message_read(conversation, user, last_read_message_id)
      ConversationChannel.broadcast_to(
        conversation,
        {
          event: 'message_read',
          conversation_id: conversation.id,
          user_id: user.id,
          last_read_message_id: last_read_message_id
        }
      )
    end

    def self.message_reacted(message)
      ConversationChannel.broadcast_to(
        message.conversation,
        {
          event: 'message_reacted',
          conversation_id: message.conversation_id,
          message_id: message.id,
          heart_count: message.heart_count,
          hearted_user_ids: message.message_reactions.heart.pluck(:user_id)
        }
      )
    end

    def self.conversation_updated(conversation)
      conversation = Conversations::SerializationQuery.new(id: conversation.id).call

      ConversationChannel.broadcast_to(
        conversation,
        {
          event: 'conversation_updated',
          conversation_id: conversation.id,
          conversation: ConversationBlueprint.render_as_hash(
            conversation,
            conversation_serialization_options(conversation, current_user: nil)
          )
        }
      )

      conversation.users.each do |user|
        CurrentUserConversationsChannel.broadcast_to(
          user,
          {
            event: 'conversation_updated',
            conversation_id: conversation.id,
            conversation: ConversationBlueprint.render_as_hash(
              conversation,
              conversation_serialization_options(conversation, current_user: user)
            )
          }
        )
      end
    end

    def self.conversation_serialization_options(conversation, current_user:)
      index_serialization_context_builder = Conversations::IndexSerializationContextBuilder.new(
        conversations: [ conversation ],
        current_user: current_user
      ).call

      { current_user: current_user }.merge(index_serialization_context_builder)
    end

    private_class_method :conversation_serialization_options
  end
end
