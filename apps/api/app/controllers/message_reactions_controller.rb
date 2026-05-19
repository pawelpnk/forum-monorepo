class MessageReactionsController < ApplicationController
  before_action :authenticate_user!

  def index
    render_payload(
      {
        hearts: message.message_reactions.heart.includes(:user).map do |reaction|
          {
            id: reaction.user.id,
            username: reaction.user.username
          }
        end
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
    @conversation ||= current_user.conversations
                                  .includes(conversation_memberships: :user)
                                  .find(params[:conversation_id])
  end

  def message
    @message ||= conversation.messages.find(params[:message_id])
  end

  def reaction_params
    params.require(:reaction).permit(:kind)
  end

  def serialization_options
    { current_user: current_user }
  end
end
