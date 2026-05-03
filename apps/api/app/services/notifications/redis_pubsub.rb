module Notifications
  class RedisPubsub
    def subscribe(channel, &block)
      Sidekiq.redis do |connection|
        @connection = connection
        connection.subscribe(channel) do |on|
          on.message do |_received_channel, message|
            block.call(message)
          end
        end
      end
    end

    def unsubscribe(channel)
      @connection&.unsubscribe(channel)
    rescue StandardError
      nil
    end
  end
end
