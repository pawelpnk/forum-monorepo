class UserFollowsController < ApplicationController
  before_action :authenticate_user!

  def index
    follows = UserFollows::ListQuery.new(user: current_user).call

    render_payload(
      {
        users: follows.map { |follow| UserFollows::ItemBuilder.new(user_follow: follow).call }
      }
    )
  end

  def create
    result = UserFollows::CreateService.new(
      user: current_user,
      followed_id: user_follow_params[:followed_id]
    ).call

    render_payload(
      { user: UserFollows::ItemBuilder.new(user_follow: result.user_follow).call },
      status: result.status
    )
  end

  def destroy
    UserFollows::DestroyService.new(
      user: current_user,
      followed_id: user_follow_params[:followed_id]
    ).call

    render_no_content
  end

  private

  def user_follow_params
    source = params[:user_follow].present? ? params.require(:user_follow) : params
    source.permit(:followed_id)
  end
end
