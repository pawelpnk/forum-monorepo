module Account
  class AvatarsController < ApplicationController
    before_action :authenticate_user!

    def create
      user = Media::ProcessAvatarService.new(
        user: current_user,
        file: avatar_params[:file],
        crop_params: crop_params
      ).call

      render_user(user)
    end

    def destroy
      current_user.avatar.purge if current_user.avatar.attached?

      render_user(current_user)
    end

    private

    def avatar_params
      params.require(:avatar).permit(:file)
    end

    def crop_params
      params.fetch(:avatar, {}).permit(:crop_x, :crop_y, :crop_width, :crop_height)
    end

    def render_user(user)
      render_payload({ user: serialize_as_hash(blueprint: UserBlueprint, value: user) })
    end
  end
end
