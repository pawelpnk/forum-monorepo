RSpec.describe Notifications::StreamService do
  describe '#call' do
    subject(:stream_notifications) { service.call }

    let(:stream) { instance_double(ActionController::Live::Buffer) }
    let(:pubsub) { instance_double(Notifications::RedisPubsubAdapter) }
    let(:subscription_options) do
      {
        timeout: 25,
        on_timeout: kind_of(Proc),
        stop_when: kind_of(Proc)
      }
    end
    let(:service) do
      described_class.new(
        stream: stream,
        recipient_id: 7,
        pubsub: pubsub,
        stream_lifetime: 90,
        heartbeat_interval: 25
      )
    end
    let(:clock_values) { [ 100.0, 160.0, 190.0 ] }
    let(:monotonic_clock) { -> { clock_values.shift } }
    let(:stale_service) do
      described_class.new(
        stream: stream,
        recipient_id: 7,
        pubsub: pubsub,
        stream_lifetime: 90,
        heartbeat_interval: 25,
        monotonic_clock: monotonic_clock
      )
    end
    let(:observed_stop_states) { [] }

    before do
      allow(stream).to receive(:write)
      allow(pubsub).to receive(:unsubscribe)
    end

    it 'subscribes to the user notifications channel' do
      allow(pubsub).to receive(:subscribe)

      stream_notifications

      expect(pubsub).to have_received(:subscribe).with(
        'notifications:user:7',
        **subscription_options
      )
    end

    it 'writes SSE event payload when Redis message arrives' do
      allow(pubsub).to receive(:subscribe) do |_channel, **_options, &block|
        block.call('{"type":"notification.created"}')
      end

      stream_notifications

      expect(stream).to have_received(:write).with(": connected\n\n")
      expect(stream).to have_received(:write).with("event: notification.created\n")
      expect(stream).to have_received(:write).with("data: {\"type\":\"notification.created\"}\n\n")
    end

    it 'writes heartbeat comments while waiting for messages' do
      allow(pubsub).to receive(:subscribe) do |_channel, on_timeout:, **_options, &block|
        on_timeout.call
        block.call('{"type":"notification.created"}')
      end

      stream_notifications

      expect(stream).to have_received(:write).with(": ping\n\n")
    end

    it 'marks the subscription stale after the configured lifetime' do
      capture_stop_states

      stale_service.call

      expect(observed_stop_states).to eq([ false, true ])
    end

    it 'unsubscribes in ensure' do
      allow(pubsub).to receive(:subscribe).and_raise(IOError)

      expect { stream_notifications }.to raise_error(IOError)
      expect(pubsub).to have_received(:unsubscribe).with('notifications:user:7')
    end

    def capture_stop_states
      allow(pubsub).to receive(:subscribe) do |_channel, stop_when:, **_options|
        observed_stop_states << stop_when.call
        observed_stop_states << stop_when.call
      end
    end
  end
end
