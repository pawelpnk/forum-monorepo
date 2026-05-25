class MessagesController < ApplicationController
  before_action :authenticate_user!
  before_action -> { enforce_posting_allowed!(UserRestriction::MESSAGING_AREA) }, only: :create

  def index
    messages = Messages::PaginatedQuery.new(
      conversation: conversation,
      before_id: params[:before_id],
      limit: params[:limit]
    ).call

    metadata = Messages::PaginationMetadataBuilder.new(
      conversation: conversation,
      messages: messages
    ).call

    render_payload(
      {
        messages: serialize_as_hash(
          blueprint: MessageBlueprint,
          value: messages,
          options: serialization_options
        ),
        next_before_id: metadata[:next_before_id],
        has_more: metadata[:has_more]
      }
    )
  end

  def create
    message = Messaging::CreateMessageService.new(
      current_user: current_user,
      conversation: conversation,
      body: message_body_params[:body],
      images: image_files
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

  def message_body_params
    params.require(:message).permit(:body)
  end

  def image_files
    params.require(:message).permit(images: [])[:images]
  end

  def serialization_options
    { current_user: current_user }
  end
end
