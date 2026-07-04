RSpec.describe Mentions::MentionNotifierService do
  describe '#call' do
    subject(:notify_mentions) { service.call }

    let(:service) { described_class.new(notifiable: post_record) }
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
      notify_mentions

      notification = Notification.find_by!(recipient: alice)

      expect(Notifications::MentionMetadataBuilder).to have_received(:new).with(notifiable: post_record)
      expect(notification.metadata).to include('source' => 'builder')
    end

    it 'publishes created notification' do
      notify_mentions

      notification = Notification.find_by!(recipient: alice)

      expect(publisher).to have_received(:publish_created).with(notification)
    end

    context 'with multiple mentioned users' do
      let(:bob) { create(:user, username: 'bob', email: 'bob@example.com') }
      let(:post_record) { create(:post, topic: topic, user: author, body: 'Hi @alice and @bob') }

      before do
        bob
      end

      it 'builds mention metadata once' do
        notify_mentions

        expect(Notification.where(kind: 'mention', notifiable: post_record).count).to eq(2)
        expect(Notifications::MentionMetadataBuilder).to have_received(:new).once.with(notifiable: post_record)
        expect(metadata_builder).to have_received(:call).once
      end
    end

    it 'stays idempotent' do
      service.call

      expect { service.call }.not_to change(Notification, :count)
    end
  end
end
