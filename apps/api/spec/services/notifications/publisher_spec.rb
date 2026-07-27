RSpec.describe Notifications::Publisher do
  describe '.publish_created' do
    let(:publisher) { instance_double(described_class, publish_created: true) }
    let(:notification) { build_stubbed(:notification) }

    before do
      allow(described_class).to receive(:new).and_return(publisher)
    end

    it 'publishes with the default publisher instance' do
      described_class.publish_created(notification)

      expect(publisher).to have_received(:publish_created).with(notification)
    end
  end

  describe '#publish_created' do
    subject(:publish_created) { described_class.new(redis: redis_client).publish_created(notification) }

    let(:redis_client_class) do
      Class.new do
        def publish(*); end
      end
    end
    let(:redis_client) { instance_double(redis_client_class) }
    let(:published_payload) { {} }
    let(:rendered_notifications) { [] }
    let(:recipient) { create(:user) }
    let(:actor) { create(:user, username: 'author') }
    let(:notifiable) { create(:post, user: actor) }
    let(:read_notification) { create(:notification, recipient: recipient, read_at: 1.minute.ago) }
    let(:notification) do
      create(
        :notification,
        recipient: recipient,
        actor: actor,
        notifiable: notifiable,
        metadata: { 'post_id' => notifiable.id, 'actor_username' => actor.username }
      )
    end

    before do
      allow(redis_client).to receive(:publish) do |_channel, payload|
        published_payload.replace(JSON.parse(payload))
      end
    end

    it 'publishes notification payload to the recipient channel' do
      publish_created

      expect(redis_client).to have_received(:publish).with("notifications:user:#{recipient.id}", kind_of(String))
    end

    it 'includes notification details and unread count in the payload' do
      read_notification

      publish_created

      expect(published_payload).to include('type' => 'notification.created', 'unread_count' => 1)
      expect(published_payload['notification']).to include('id' => notification.id, 'notifiable_id' => notifiable.id)
      expect(published_payload['notification']['actor']).to include('id' => actor.id, 'username' => 'author')
    end

    it 'reloads notification with actor and recipient before building payload' do
      stub_notification_rendering
      allow(Notifications::UnreadCountQuery).to receive(:new).and_call_original

      publish_created

      expect(rendered_notification).not_to equal(notification)
      expect(preloaded_notification_associations).to all(be_loaded)
      expect(Notifications::UnreadCountQuery).to have_received(:new).with(user: recipient)
    end
  end

  describe '.channel_for' do
    it 'returns the recipient notification channel' do
      expect(described_class.channel_for(7)).to eq('notifications:user:7')
    end
  end

  def stub_notification_rendering
    allow(NotificationBlueprint).to receive(:render_as_hash) do |rendered_notification|
      rendered_notifications << rendered_notification
      { id: rendered_notification.id }
    end
  end

  def rendered_notification
    rendered_notifications.first
  end

  def preloaded_notification_associations
    [
      rendered_notification.association(:actor),
      rendered_notification.association(:recipient)
    ]
  end
end
