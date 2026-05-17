RSpec.describe Notifications::StreamService do
  describe '#call' do
    subject(:stream_notifications) { service.call }

    let(:stream) { instance_double(ActionController::Live::Buffer) }
    let(:pubsub) { instance_double(Notifications::RedisPubsub) }
    let(:service) do
      described_class.new(
        stream: stream,
        recipient_id: 7,
        pubsub: pubsub
      )
    end

    before do
      allow(stream).to receive(:write)
      allow(pubsub).to receive(:unsubscribe)
    end

    it 'subscribes to the user notifications channel' do
      allow(pubsub).to receive(:subscribe)

      stream_notifications

      expect(pubsub).to have_received(:subscribe).with(
        'notifications:user:7',
        on_timeout: kind_of(Proc)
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
      allow(pubsub).to receive(:subscribe) do |_channel, on_timeout:, &block|
        on_timeout.call
        block.call('{"type":"notification.created"}')
      end

      stream_notifications

      expect(stream).to have_received(:write).with(": keepalive\n\n")
    end

    it 'unsubscribes in ensure' do
      allow(pubsub).to receive(:subscribe).and_raise(IOError)

      expect { stream_notifications }.to raise_error(IOError)
      expect(pubsub).to have_received(:unsubscribe).with('notifications:user:7')
    end
  end
end
