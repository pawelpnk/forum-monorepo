class UserFollowsController < ApplicationController
  before_action :authenticate_user!

  def index
    render_payload(UserFollows::IndexResponseBuilder.new(user: current_user).call)
  end

  def create
    response = UserFollows::CreateResponseService.new(
      user: current_user,
      followed_id: user_follow_params[:followed_id]
    ).call

    render_payload(response[:payload], status: response[:status])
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
