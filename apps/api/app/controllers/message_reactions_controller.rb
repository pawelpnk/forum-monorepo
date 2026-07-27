class MessageReactionsController < ApplicationController
  before_action :authenticate_user!

  def index
    render_payload(
      Messages::Reactions::IndexResponseBuilder.new(
        user: current_user,
        conversation_id: params[:conversation_id],
        message_id: params[:message_id]
      ).call
    )
  end

  def update
    updated_message = Messages::Reactions::UpdateService.new(
      current_user: current_user,
      conversation_id: params[:conversation_id],
      message_id: params[:message_id],
      kind: reaction_params[:kind]
    ).call

    render_payload(
      {
        message: serialize_as_hash(
          blueprint: MessageBlueprint,
          value: updated_message,
          options: serialization_options
        )
      }
    )
  end

  private

  def reaction_params
    params.require(:reaction).permit(:kind)
  end
end
