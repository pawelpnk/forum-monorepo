module Notifications
  class StreamService
    def initialize(stream:, recipient_id:, pubsub: Notifications::RedisPubsub.new)
      @stream = stream
      @recipient_id = recipient_id
      @pubsub = pubsub
    end

    def call
      write_comment('connected')

      pubsub.subscribe(channel, on_timeout: -> { write_comment('keepalive') }) do |payload|
        write_event('notification.created', payload)
      end
    ensure
      pubsub.unsubscribe(channel)
    end

    private

    attr_reader :stream, :recipient_id, :pubsub

    def channel
      Notifications::Publisher.channel_for(recipient_id)
    end

    def write_comment(comment)
      stream.write(": #{comment}\n\n")
    end

    def write_event(event_name, payload)
      stream.write("event: #{event_name}\n")
      stream.write("data: #{payload}\n\n")
    end
  end
end
