module Admin
  class UsersController < ApplicationController
    before_action :authenticate_admin!

    def index
      users = Admin::Users::ListQuery.new.call

      render_payload(
        {
          users: serialize_as_hash(
            blueprint: Admin::UserBlueprint,
            value: users
          )
        }
      )
    end

    def show
      render_payload(
        {
          user: serialize_as_hash(
            blueprint: Admin::UserBlueprint,
            value: user,
            options: { view: :detail }
          )
        }
      )
    end

    private

    def user
      @user ||= Admin::Users::FindQuery.new(id: params[:id]).call
    end
  end
end
