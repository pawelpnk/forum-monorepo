module Notifications
  class StreamsController < ApplicationController
    include ActionController::Live

    before_action :authenticate_user!

    def show
      response.headers['Content-Type'] = 'text/event-stream'
      response.headers['Cache-Control'] = 'no-cache'
      response.headers['X-Accel-Buffering'] = 'no'

      Notifications::StreamService.new(
        stream: response.stream,
        recipient_id: current_user.id
      ).call
    rescue IOError, ActionController::Live::ClientDisconnected
      nil
    ensure
      response.stream.close
    end
  end
end
