RSpec.describe Notifications::CreateLoungeReplyNotificationJob, type: :job do
  describe '#perform' do
    let(:redis_client_class) do
      Class.new do
        def publish(*); end
      end
    end
    let(:post_author) { create(:user, username: 'author', email: 'author@example.com') }
    let(:reply_author) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:lounge_post) { create(:lounge_post, user: post_author) }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, user: reply_author, body: 'Reply body') }
    let(:redis_connection) { instance_double(redis_client_class) }

    before do
      allow(described_class).to receive(:perform_async)
      allow(Sidekiq).to receive(:redis).and_yield(redis_connection)
      allow(redis_connection).to receive(:publish)
    end

    it 'creates a reply notification for the lounge post author' do
      expect { described_class.new.perform(lounge_reply.id) }.to change(Notification, :count).by(1)

      notification = Notification.last

      expect(notification).to be_reply
      expect(notification.recipient).to eq(post_author)
      expect(notification.actor).to eq(reply_author)
    end

    it 'does not create duplicate notifications on retry' do
      described_class.new.perform(lounge_reply.id)

      expect { described_class.new.perform(lounge_reply.id) }.not_to change(Notification, :count)
    end

    it 'does not notify when replying to own lounge post' do
      own_reply = create(:lounge_reply, lounge_post: lounge_post, user: post_author)

      expect { described_class.new.perform(own_reply.id) }.not_to change(Notification, :count)
    end

    it 'stores lounge reply metadata' do
      described_class.new.perform(lounge_reply.id)

      expect(Notification.last.metadata).to include(
        'lounge_post_id' => lounge_post.id,
        'lounge_reply_id' => lounge_reply.id,
        'target_type' => 'lounge_reply',
        'actor_username' => 'alice'
      )
    end

    it 'publishes notification events' do
      described_class.new.perform(lounge_reply.id)

      expect(redis_connection).to have_received(:publish).with("notifications:user:#{post_author.id}", kind_of(String))
    end
  end
end
