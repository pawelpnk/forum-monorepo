module Notifications
  class RedisPubsubAdapter
    REDIS_URL = ENV.fetch('REDIS_URL', 'redis://redis:6379/0')

    def subscribe(channel, timeout: 15, on_timeout: nil, stop_when: nil, &block)
      @pubsub = redis_client.pubsub
      @pubsub.call('SUBSCRIBE', channel)

      loop do
        break if stop_when&.call

        event = @pubsub.next_event(timeout)

        if event.nil?
          on_timeout&.call
          next
        end

        type, received_channel, message = event

        break if type == 'unsubscribe'
        next unless type == 'message' && received_channel == channel

        block.call(message)
      end
    end

    def unsubscribe(channel)
      @pubsub&.call('UNSUBSCRIBE', channel)
      @pubsub&.close
    rescue StandardError
      nil
    end

    private

    def redis_client
      @redis_client ||= RedisClient.config(url: REDIS_URL).new_client
    end
  end
end
