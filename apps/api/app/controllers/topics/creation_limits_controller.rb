module Topics
  class CreationLimitsController < ApplicationController
    before_action :authenticate_user!

    def show
      response_payload = Topics::CreationLimits::ShowResponseBuilder.new(current_user: current_user).call

      render_payload(response_payload)
    end
  end
end
