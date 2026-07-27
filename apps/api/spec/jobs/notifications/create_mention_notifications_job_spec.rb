RSpec.describe Notifications::CreateMentionNotificationsJob, type: :job do
  describe '#perform' do
    let(:publisher) { instance_double(Notifications::Publisher, publish_created: true) }
    let(:author) { create(:user, username: 'author', email: 'author@example.com') }
    let(:alice) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:bob) { create(:user, username: 'bob', email: 'bob@example.com') }
    let(:topic) { create(:topic, user: author) }
    let(:post_record) { create(:post, topic: topic, user: author, body: 'Hi @alice and @bob and @alice') }
    let(:self_mention_post) { create(:post, topic: topic, user: author, body: 'Hello @author') }
    let(:mentioned_users) do
      Array.new(11) do |index|
        create(:user, username: "mention_job_#{index}", email: "mention-job-#{index}@example.com")
      end
    end
    let(:capped_post_body) { mentioned_users.map { |mentioned| "@#{mentioned.username}" }.join(' ') }
    let(:capped_post) { create(:post, topic: topic, user: author, body: capped_post_body) }
    let(:lounge_post) { create(:lounge_post, user: author, body: 'Hi @alice') }
    let(:reply_lounge_post) { create(:lounge_post, user: author) }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: reply_lounge_post, user: author, body: 'Hi @alice') }

    before do
      alice
      bob
      allow(described_class).to receive(:perform_async)
      allow(Notifications::Publisher).to receive(:new).and_return(publisher)
    end

    it 'creates notifications' do
      expect { described_class.new.perform(Post.name, post_record.id) }.to change(Notification, :count).by(2)
    end

    it 'does not create duplicate notifications on retry' do
      described_class.new.perform(Post.name, post_record.id)

      expect { described_class.new.perform(Post.name, post_record.id) }.not_to change(Notification, :count)
    end

    it 'ignores self mention' do
      expect { described_class.new.perform(Post.name, self_mention_post.id) }.not_to change(Notification, :count)
    end

    it 'respects max 10 active mentioned users' do
      expect { described_class.new.perform(Post.name, capped_post.id) }.to change(Notification, :count).by(10)
    end

    it 'publishes Redis event for each created notification' do
      described_class.new.perform(Post.name, post_record.id)

      notification = Notification.find_by!(recipient: alice)

      expect(publisher).to have_received(:publish_created).with(notification)
    end

    it 'publishes Redis event for each recipient' do
      described_class.new.perform(Post.name, post_record.id)

      notification = Notification.find_by!(recipient: bob)

      expect(publisher).to have_received(:publish_created).with(notification)
    end

    it 'saves notification in the database for offline users' do
      described_class.new.perform(Post.name, post_record.id)

      notification = Notification.find_by!(recipient: alice)

      expect(notification.metadata).to include('topic_id' => topic.id, 'post_id' => post_record.id)
    end

    it 'stores actor username and excerpt in notification metadata' do
      described_class.new.perform(Post.name, post_record.id)

      notification = Notification.find_by!(recipient: alice)

      expect(notification.metadata).to include('actor_username' => author.username)
      expect(notification.metadata['excerpt']).to be_present
    end

    it 'performs without TypeError' do
      expect { described_class.new.perform(Post.name, post_record.id) }.not_to raise_error
    end

    it 'creates lounge post mention notifications' do
      expect { described_class.new.perform('LoungePost', lounge_post.id) }.to change(Notification, :count).by(1)

      notification = Notification.last

      expect(notification.notifiable).to eq(lounge_post)
      expect(notification.metadata).to include('lounge_post_id' => lounge_post.id, 'target_type' => 'lounge_post')
    end

    it 'creates lounge reply mention notifications' do
      expect { described_class.new.perform('LoungeReply', lounge_reply.id) }.to change(Notification, :count).by(1)

      notification = Notification.last

      expect(notification.notifiable).to eq(lounge_reply)
      expect(notification.metadata).to include('lounge_post_id' => reply_lounge_post.id, 'lounge_reply_id' => lounge_reply.id, 'target_type' => 'lounge_reply')
    end
  end
end
