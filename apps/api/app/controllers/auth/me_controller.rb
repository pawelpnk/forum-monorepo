module Auth
  class MeController < ApplicationController
    before_action :authenticate_user!

    def show
      render_payload({ user: serialize_as_hash(blueprint: UserBlueprint, value: current_user) })
    end
  end
end
