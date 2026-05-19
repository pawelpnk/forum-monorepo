class MessagesController < ApplicationController
  before_action :authenticate_user!

  def index
    result = Messages::PaginatedQuery.new(
      conversation: conversation,
      before_id: params[:before_id],
      limit: params[:limit]
    ).call

    render_payload(
      {
        messages: serialize_as_hash(
          blueprint: MessageBlueprint,
          value: result[:messages],
          options: serialization_options
        ),
        next_before_id: result[:next_before_id],
        has_more: result[:has_more]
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
    @conversation ||= Conversations::FindWithMembershipsQuery.new(
      user: current_user,
      id: params[:conversation_id]
    ).call
  end

  def message_params
    params.require(:message).permit(:body)
  end

  def serialization_options
    { current_user: current_user }
  end
end
