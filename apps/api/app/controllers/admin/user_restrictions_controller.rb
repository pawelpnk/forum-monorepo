module Admin
  class UserRestrictionsController < ApplicationController
    before_action :authenticate_admin!

    def create
      restriction = Admin::UserRestrictions::CreateService.new(
        moderator: current_user,
        user_id: params[:user_id],
        attributes: restriction_params.to_h.symbolize_keys
      ).call

      render_restriction(restriction, status: :created)
    end

    def revoke
      restriction = Admin::UserRestrictions::RevokeService.new(
        moderator: current_user,
        restriction_id: params[:id]
      ).call

      render_restriction(restriction)
    end

    private

    def restriction_params
      params.require(:restriction).permit(
        :kind,
        :reason,
        :duration,
        :expires_at,
        blocked_areas: [],
        metadata: {}
      )
    end

    def render_restriction(restriction, status: :ok)
      render_payload(
        {
          restriction: serialize_as_hash(
            blueprint: UserRestrictionBlueprint,
            value: restriction
          )
        },
        status: status
      )
    end
  end
end
