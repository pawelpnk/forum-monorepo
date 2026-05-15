class UserFollowsController < ApplicationController
  before_action :authenticate_user!

  def index
    follows = current_user.following_relationships.includes(:followed).order(created_at: :desc)

    render_payload({ users: follows.map { |follow| user_follow_item(follow) } })
  end

  def create
    followed = User.find(user_follow_params[:followed_id])

    return render_forbidden(message: 'You cannot follow yourself') if followed == current_user

    user_follow = current_user.following_relationships.find_or_initialize_by(followed: followed)
    status = user_follow.new_record? ? :created : :ok

    if user_follow.new_record? && UserFollow.limit_reached?(current_user)
      return render_forbidden(message: 'User follow limit reached')
    end

    user_follow.save!

    render_payload({ user: user_follow_item(user_follow) }, status: status)
  end

  def destroy
    followed = User.find(user_follow_params[:followed_id])

    current_user.following_relationships.find_by(followed: followed)&.destroy!

    render_no_content
  end

  private

  def user_follow_params
    source = params[:user_follow].present? ? params.require(:user_follow) : params
    source.permit(:followed_id)
  end

  def user_follow_item(user_follow)
    followed = user_follow.followed

    {
      id: followed.id,
      username: followed.username,
      role: followed.role,
      url: "/users/#{followed.username}",
      followed_at: user_follow.created_at
    }
  end
end
