class MessageReactionsController < ApplicationController
  before_action :authenticate_user!

  def index
    render_payload(
      {
        hearts: Messages::HeartReactionUsersQuery.new(message: message).call
      }
    )
  end

  def update
    updated_message = Messaging::ToggleMessageReactionService.new(
      current_user: current_user,
      message: message,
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

  def conversation
    @conversation ||= Conversations::FindWithMembershipsQuery.new(
      user: current_user,
      id: params[:conversation_id]
    ).call
  end

  def message
    @message ||= Messages::FindQuery.new(
      conversation: conversation,
      id: params[:message_id]
    ).call
  end

  def reaction_params
    params.require(:reaction).permit(:kind)
  end

  def serialization_options
    { current_user: current_user }
  end
end
