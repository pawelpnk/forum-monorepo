module Notifications
  class StreamService
    DEFAULT_STREAM_LIFETIME = 90.seconds.to_f
    DEFAULT_HEARTBEAT_INTERVAL = 25.seconds.to_f

    def initialize(
      stream:,
      recipient_id:,
      pubsub: Notifications::RedisPubsubAdapter.new,
      stream_lifetime: DEFAULT_STREAM_LIFETIME,
      heartbeat_interval: DEFAULT_HEARTBEAT_INTERVAL,
      monotonic_clock: -> { Process.clock_gettime(Process::CLOCK_MONOTONIC) }
    )
      @stream = stream
      @recipient_id = recipient_id
      @pubsub = pubsub
      @stream_lifetime = stream_lifetime
      @heartbeat_interval = heartbeat_interval
      @monotonic_clock = monotonic_clock
    end

    def call
      @started_at = monotonic_clock.call
      write_comment('connected')

      pubsub.subscribe(
        channel,
        timeout: heartbeat_interval,
        on_timeout: -> { write_comment('ping') },
        stop_when: -> { stream_expired? }
      ) do |payload|
        write_event('notification.created', payload)
      end
    ensure
      pubsub.unsubscribe(channel)
    end

    private

    attr_reader :stream,
                :recipient_id,
                :pubsub,
                :stream_lifetime,
                :heartbeat_interval,
                :monotonic_clock

    def channel
      Notifications::Publisher.channel_for(recipient_id)
    end

    def stream_expired?
      monotonic_clock.call - @started_at >= stream_lifetime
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
