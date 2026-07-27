class MessagesController < ApplicationController
  before_action :authenticate_user!
  before_action -> { enforce_posting_allowed!(UserRestriction::MESSAGING_AREA) }, only: :create

  def index
    index_payload = Messages::IndexPayloadBuilder.new(
      current_user: current_user,
      conversation_id: params[:conversation_id],
      before_id: params[:before_id],
      limit: params[:limit]
    ).call

    render_payload(
      {
        messages: serialize_as_hash(
          blueprint: MessageBlueprint,
          value: index_payload[:messages],
          options: serialization_options
        ),
        next_before_id: index_payload[:metadata][:next_before_id],
        has_more: index_payload[:metadata][:has_more]
      }
    )
  end

  def create
    message = Messages::CreateService.new(
      current_user: current_user,
      conversation_id: params[:conversation_id],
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
    render_payload(
      Messages::ReadResponseService.new(
        current_user: current_user,
        conversation_id: params[:conversation_id],
        message_id: params.require(:message_id)
      ).call
    )
  end

  private

  def message_body_params
    params.require(:message).permit(:body)
  end

  def image_files
    params.require(:message).permit(images: [])[:images]
  end
end
