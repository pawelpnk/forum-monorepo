RSpec.describe Notifications::LoungeReplyNotifierService do
  describe '#call' do
    let(:publisher) { instance_double(Notifications::Publisher, publish_created: true) }
    let(:metadata_builder) { instance_double(Notifications::LoungeReplyMetadataBuilder, call: { source: 'builder' }) }
    let(:post_author) { create(:user, username: 'author', email: 'author@example.com') }
    let(:reply_author) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:lounge_post) { create(:lounge_post, user: post_author) }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, user: reply_author, body: 'Reply body') }
    let(:own_reply) { create(:lounge_reply, lounge_post: lounge_post, user: post_author) }
    let(:service_lounge_reply) { lounge_reply }
    let(:service) { described_class.new(lounge_reply: service_lounge_reply) }

    before do
      allow(Notifications::CreateLoungeReplyNotificationJob).to receive(:perform_async)
      allow(Notifications::Publisher).to receive(:new).and_return(publisher)
      allow(Notifications::LoungeReplyMetadataBuilder).to receive(:new).and_return(metadata_builder)
    end

    it 'creates notification with metadata from builder' do
      service.call

      notification = Notification.find_by!(recipient: post_author)

      expect(Notifications::LoungeReplyMetadataBuilder).to have_received(:new).with(lounge_reply: lounge_reply)
      expect(notification.metadata).to include('source' => 'builder')
    end

    context 'when the post author replies to their own post' do
      let(:service_lounge_reply) { own_reply }

      it 'does not notify post author' do
        expect { service.call }.not_to change(Notification, :count)
      end
    end

    context 'when the own reply has unloaded user associations' do
      let(:service_lounge_reply) { LoungeReply.find(own_reply.id) }

      it 'does not load users for the own-reply guard' do
        expect(service_lounge_reply.association(:user)).not_to be_loaded

        service.call

        expect(service_lounge_reply.association(:user)).not_to be_loaded
        expect(service_lounge_reply.lounge_post.association(:user)).not_to be_loaded
      end
    end

    it 'publishes created notification' do
      service.call

      notification = Notification.find_by!(recipient: post_author)

      expect(publisher).to have_received(:publish_created).with(notification)
    end

    it 'stays idempotent' do
      service.call

      expect { service.call }.not_to change(Notification, :count)
    end
  end
end
