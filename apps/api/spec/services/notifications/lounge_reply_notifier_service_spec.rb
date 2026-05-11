RSpec.describe Notifications::LoungeReplyNotifierService do
  describe '#call' do
    let(:publisher) { instance_double(Notifications::Publisher, publish_created: true) }
    let(:metadata_builder) { instance_double(Notifications::LoungeReplyMetadataBuilder, call: { source: 'builder' }) }
    let(:post_author) { create(:user, username: 'author', email: 'author@example.com') }
    let(:reply_author) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:lounge_post) { create(:lounge_post, user: post_author) }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, user: reply_author, body: 'Reply body') }

    before do
      allow(Notifications::CreateLoungeReplyNotificationJob).to receive(:perform_async)
      allow(Notifications::Publisher).to receive(:new).and_return(publisher)
      allow(Notifications::LoungeReplyMetadataBuilder).to receive(:new).and_return(metadata_builder)
    end

    it 'creates notification with metadata from builder' do
      described_class.new(lounge_reply: lounge_reply).call

      notification = Notification.find_by!(recipient: post_author)

      expect(Notifications::LoungeReplyMetadataBuilder).to have_received(:new).with(lounge_reply: lounge_reply)
      expect(notification.metadata).to include('source' => 'builder')
    end

    it 'does not notify post author when author replies to own post' do
      own_reply = create(:lounge_reply, lounge_post: lounge_post, user: post_author)

      expect { described_class.new(lounge_reply: own_reply).call }.not_to change(Notification, :count)
    end

    it 'publishes created notification' do
      described_class.new(lounge_reply: lounge_reply).call

      notification = Notification.find_by!(recipient: post_author)

      expect(publisher).to have_received(:publish_created).with(notification)
    end

    it 'stays idempotent' do
      described_class.new(lounge_reply: lounge_reply).call

      expect { described_class.new(lounge_reply: lounge_reply).call }.not_to change(Notification, :count)
    end
  end
end
