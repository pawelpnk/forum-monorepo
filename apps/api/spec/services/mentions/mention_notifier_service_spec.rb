RSpec.describe Mentions::MentionNotifierService do
  describe '#call' do
    let(:publisher) { instance_double(Notifications::Publisher, publish_created: true) }
    let(:metadata_builder) { instance_double(Notifications::MentionMetadataBuilder, call: { source: 'builder' }) }
    let(:author) { create(:user, username: 'author', email: 'author@example.com') }
    let(:alice) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:topic) { create(:topic, user: author) }
    let(:post_record) { create(:post, topic: topic, user: author, body: 'Hi @alice') }

    before do
      alice
      allow(Notifications::Publisher).to receive(:new).and_return(publisher)
      allow(Notifications::MentionMetadataBuilder).to receive(:new).and_return(metadata_builder)
    end

    it 'creates notification with metadata from builder' do
      described_class.new(notifiable: post_record).call

      notification = Notification.find_by!(recipient: alice)

      expect(Notifications::MentionMetadataBuilder).to have_received(:new).with(notifiable: post_record)
      expect(notification.metadata).to include('source' => 'builder')
    end

    it 'publishes created notification' do
      described_class.new(notifiable: post_record).call

      notification = Notification.find_by!(recipient: alice)

      expect(publisher).to have_received(:publish_created).with(notification)
    end

    it 'stays idempotent' do
      described_class.new(notifiable: post_record).call

      expect { described_class.new(notifiable: post_record).call }.not_to change(Notification, :count)
    end
  end
end
