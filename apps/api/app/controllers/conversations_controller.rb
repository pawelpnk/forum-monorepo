class ConversationsController < ApplicationController
  before_action :authenticate_user!
  before_action -> { enforce_posting_allowed!(UserRestriction::MESSAGING_AREA) }, only: [ :direct, :rooms, :members ]

  def index
    conversations = Conversations::ListQuery.new(user: current_user).call

    render_payload(
      {
        conversations: serialize_as_hash(
          blueprint: ConversationBlueprint,
          value: conversations,
          options: serialization_options
        )
      }
    )
  end

  def show
    render_payload(
      {
        conversation: serialize_as_hash(
          blueprint: ConversationBlueprint,
          value: conversation,
          options: serialization_options.merge(view: :detail)
        )
      }
    )
  end

  def direct
    conversation = Messaging::CreateDirectConversationService.new(
      current_user: current_user,
      target_user_id: direct_params[:user_id]
    ).call

    render_conversation(conversation, status: :created)
  end

  def rooms
    conversation = Messaging::CreateRoomConversationService.new(
      current_user: current_user,
      title: room_params[:title],
      user_ids: room_params[:user_ids]
    ).call

    render_conversation(conversation, status: :created)
  end

  def members
    updated_conversation = Messaging::AddMembersService.new(
      current_user: current_user,
      conversation: conversation,
      user_ids: member_params[:user_ids]
    ).call

    render_conversation(updated_conversation)
  end

  private

  def conversation
    @conversation ||= Conversations::FindQuery.new(
      user: current_user,
      id: params[:id]
    ).call
  end

  def direct_params
    params.require(:conversation).permit(:user_id)
  end

  def room_params
    params.require(:conversation).permit(:title, user_ids: [])
  end

  def member_params
    params.require(:conversation).permit(user_ids: [])
  end

  def render_conversation(conversation, status: :ok)
    render_payload(
      {
        conversation: serialize_as_hash(
          blueprint: ConversationBlueprint,
          value: conversation,
          options: serialization_options.merge(view: :detail)
        )
      },
      status: status
    )
  end

  def serialization_options
    { current_user: current_user }
  end
end
