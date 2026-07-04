RSpec.describe Notifications::RedisPubsubAdapter do
  describe '#subscribe' do
    let(:redis_config) { instance_double(RedisClient::Config) }
    let(:redis_client) { instance_double(RedisClient) }
    let(:pubsub) { instance_double(RedisClient::PubSub) }
    let(:pubsub_service) { described_class.new }

    before do
      allow(RedisClient).to receive(:config).and_return(redis_config)
      allow(redis_config).to receive(:new_client).and_return(redis_client)
      allow(redis_client).to receive(:pubsub).and_return(pubsub)
      allow(pubsub).to receive(:call)
      allow(pubsub).to receive(:close)
    end

    it 'subscribes to the matching channel' do
      run_subscription(
        [ 'subscribe', 'notifications:user:7', 1 ],
        [ 'unsubscribe', 'notifications:user:7', 0 ]
      )

      expect(pubsub).to have_received(:call).with('SUBSCRIBE', 'notifications:user:7')
    end

    it 'yields message payloads from the matching channel' do
      yielded_payloads = run_subscription(
        [ 'subscribe', 'notifications:user:7', 1 ],
        [ 'message', 'notifications:user:7', '{"type":"notification.created"}' ],
        [ 'unsubscribe', 'notifications:user:7', 0 ]
      )

      expect(yielded_payloads).to eq([ '{"type":"notification.created"}' ])
    end

    it 'calls on_timeout while waiting for messages' do
      timeout_callback = instance_double(Proc, call: nil)

      run_subscription(nil, [ 'unsubscribe', 'notifications:user:7', 0 ], on_timeout: timeout_callback)

      expect(timeout_callback).to have_received(:call)
    end

    it 'stops when the stop predicate matches' do
      yielded_payloads = run_subscription(
        [ 'message', 'notifications:user:7', '{"type":"notification.created"}' ],
        stop_when: -> { true }
      )

      expect(yielded_payloads).to be_empty
      expect(pubsub).not_to have_received(:next_event)
    end

    def run_subscription(*events, on_timeout: nil, stop_when: nil)
      yielded_payloads = []

      allow(pubsub).to receive(:next_event).and_return(*events)

      pubsub_service.subscribe(
        'notifications:user:7',
        on_timeout: on_timeout,
        stop_when: stop_when
      ) do |payload|
        yielded_payloads << payload
      end

      yielded_payloads
    end
  end

  describe '#unsubscribe' do
    let(:pubsub) { instance_double(RedisClient::PubSub) }
    let(:pubsub_service) { described_class.new }

    before do
      allow(pubsub).to receive(:call)
      allow(pubsub).to receive(:close)
      pubsub_service.instance_variable_set(:@pubsub, pubsub)
    end

    it 'unsubscribes and closes the pubsub connection' do
      pubsub_service.unsubscribe('notifications:user:7')

      expect(pubsub).to have_received(:call).with('UNSUBSCRIBE', 'notifications:user:7')
      expect(pubsub).to have_received(:close)
    end
  end
end
