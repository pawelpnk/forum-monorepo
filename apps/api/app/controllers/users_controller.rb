class UsersController < ApplicationController
  def show
    render_payload(
      Users::PublicProfileBuilder.new(
        user: profile_user,
        current_user: current_user
      ).call
    )
  end

  private

  def profile_user
    @profile_user ||= User.find_by!(username: params[:username])
  end
end
