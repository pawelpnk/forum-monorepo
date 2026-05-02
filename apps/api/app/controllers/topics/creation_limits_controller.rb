module Topics
  class CreationLimitsController < ApplicationController
    before_action :authenticate_user!

    def show
      payload = Topics::CreationLimitsBuilder.new(current_user).call

      render_payload(payload)
    end
  end
end
