module Notifications
  class StreamsController < ApplicationController
    include ActionController::Live

    before_action :authenticate_user!

    def show
      prepare_stream_response

      Notifications::StreamService.new(
        stream: response.stream,
        recipient_id: current_user.id
      ).call
    rescue IOError, ActionController::Live::ClientDisconnected
      nil
    ensure
      response.stream.close
    end

    private

    def prepare_stream_response
      response.headers['Content-Type'] = 'text/event-stream'
      response.cache_control.clear
      response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
      response.headers['Pragma'] = 'no-cache'
      response.headers['Expires'] = '0'
      response.headers['X-Accel-Buffering'] = 'no'
      response.headers.delete('ETag')
      response.headers.delete('Last-Modified')
    end
  end
end
