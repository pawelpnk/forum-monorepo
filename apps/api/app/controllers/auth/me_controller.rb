module Auth
  class MeController < ApplicationController
    before_action :authenticate_user!

    def show
      render json: {
        user: serialize_as_hash(blueprint: UserBlueprint, value: current_user)
      }
    end
  end
end
