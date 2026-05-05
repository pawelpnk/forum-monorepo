RSpec.describe Notifications::CreateMentionNotificationsJob, type: :job do
  describe '#perform' do
    let(:redis_client_class) do
      Class.new do
        def publish(*); end
      end
    end
    let(:author) { create(:user, username: 'author', email: 'author@example.com') }
    let(:alice) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:bob) { create(:user, username: 'bob', email: 'bob@example.com') }
    let(:topic) { create(:topic, user: author) }
    let(:post_record) { create(:post, topic: topic, user: author, body: 'Hi @alice and @bob and @alice') }
    let(:redis_connection) { instance_double(redis_client_class) }

    before do
      alice
      bob
      allow(described_class).to receive(:perform_async)
      allow(Sidekiq).to receive(:redis).and_yield(redis_connection)
      allow(redis_connection).to receive(:publish)
    end

    it 'creates notifications' do
      expect { described_class.new.perform(post_record.id) }.to change(Notification, :count).by(2)
    end

    it 'does not create duplicate notifications on retry' do
      described_class.new.perform(post_record.id)

      expect { described_class.new.perform(post_record.id) }.not_to change(Notification, :count)
    end

    it 'ignores self mention' do
      self_mention_post = create(:post, topic: topic, user: author, body: 'Hello @author')

      expect { described_class.new.perform(self_mention_post.id) }.not_to change(Notification, :count)
    end

    it 'respects max 10 active mentioned users' do
      mentioned_users = Array.new(11) do |index|
        create(:user, username: "mention_job_#{index}", email: "mention-job-#{index}@example.com")
      end
      body = mentioned_users.map { |mentioned| "@#{mentioned.username}" }.join(' ')
      capped_post = create(:post, topic: topic, user: author, body: body)

      expect { described_class.new.perform(capped_post.id) }.to change(Notification, :count).by(10)
    end

    it 'publishes Redis event for each created notification' do
      described_class.new.perform(post_record.id)

      expect(redis_connection).to have_received(:publish).with("notifications:user:#{alice.id}", kind_of(String))
    end

    it 'publishes Redis event for each recipient' do
      described_class.new.perform(post_record.id)

      expect(redis_connection).to have_received(:publish).with("notifications:user:#{bob.id}", kind_of(String))
    end

    it 'saves notification in the database for offline users' do
      described_class.new.perform(post_record.id)

      notification = Notification.find_by!(recipient: alice)

      expect(notification.metadata).to include('topic_id' => topic.id, 'post_id' => post_record.id)
    end

    it 'stores actor username and excerpt in notification metadata' do
      described_class.new.perform(post_record.id)

      notification = Notification.find_by!(recipient: alice)

      expect(notification.metadata).to include('actor_username' => author.username)
      expect(notification.metadata['excerpt']).to be_present
    end

    it 'performs without TypeError' do
      expect { described_class.new.perform(post_record.id) }.not_to raise_error
    end
  end
end
