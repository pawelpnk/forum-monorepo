module Notifications
  class StreamHeadersMiddleware
    STREAM_PATHS = %w[/notifications/stream /api/notifications/stream].freeze

    def initialize(app)
      @app = app
    end

    def call(env)
      status, headers, body = app.call(env)
      return [ status, headers, body ] unless stream_request?(env)

      headers['Content-Type'] = 'text/event-stream'
      headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
      headers['Pragma'] = 'no-cache'
      headers['Expires'] = '0'
      headers['X-Accel-Buffering'] = 'no'
      headers.delete('ETag')
      headers.delete('Last-Modified')

      [ status, headers, body ]
    end

    private

    attr_reader :app

    def stream_request?(env)
      STREAM_PATHS.include?(env['PATH_INFO'])
    end
  end
end
