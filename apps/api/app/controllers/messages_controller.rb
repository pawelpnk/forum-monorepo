class MessagesController < ApplicationController
  DEFAULT_LIMIT = 20
  MAX_LIMIT = 50

  before_action :authenticate_user!

  def index
    messages = paginated_messages.to_a.reverse

    render_payload(
      {
        messages: serialize_as_hash(
          blueprint: MessageBlueprint,
          value: messages,
          options: serialization_options
        ),
        next_before_id: messages.first&.id,
        has_more: older_messages?(messages)
      }
    )
  end

  def create
    message = Messaging::CreateMessageService.new(
      current_user: current_user,
      conversation: conversation,
      body: message_params[:body]
    ).call

    render_payload(
      {
        message: serialize_as_hash(
          blueprint: MessageBlueprint,
          value: message,
          options: serialization_options
        )
      },
      status: :created
    )
  end

  def read
    membership = Messaging::MarkReadService.new(
      current_user: current_user,
      conversation: conversation,
      message_id: params.require(:message_id)
    ).call

    render_payload(
      {
        last_read_message_id: membership.last_read_message_id,
        last_read_at: membership.last_read_at
      }
    )
  end

  private

  def conversation
    @conversation ||= current_user.conversations
                                  .includes(conversation_memberships: :user)
                                  .find(params[:conversation_id])
  end

  def message_params
    params.require(:message).permit(:body)
  end

  def paginated_messages
    scope = conversation.messages
                        .includes(:user, :message_reactions, conversation: { conversation_memberships: :user })
                        .order(id: :desc)
    scope = scope.where('messages.id < ?', params[:before_id]) if params[:before_id].present?

    scope.limit(limit)
  end

  def limit
    requested_limit = params[:limit].to_i
    requested_limit = DEFAULT_LIMIT if requested_limit <= 0

    [ requested_limit, MAX_LIMIT ].min
  end

  def older_messages?(messages)
    first_message = messages.first
    return false unless first_message

    conversation.messages.where('id < ?', first_message.id).exists?
  end

  def serialization_options
    { current_user: current_user }
  end
end
