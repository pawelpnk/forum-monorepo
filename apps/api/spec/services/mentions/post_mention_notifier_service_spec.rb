RSpec.describe Mentions::PostMentionNotifierService do
  describe '#call' do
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
      allow(Notifications::CreateMentionNotificationsJob).to receive(:perform_async)
      allow(Sidekiq).to receive(:redis).and_yield(redis_connection)
      allow(redis_connection).to receive(:publish)
    end

    it 'creates one mention notification per unique valid mentioned user' do
      alice
      bob

      expect { described_class.new(post: post_record).call }.to change(Notification, :count).by(2)
    end

    it 'sets the mentioned users as recipients' do
      alice
      bob

      described_class.new(post: post_record).call

      expect(post_record.notifications.order(:id).pluck(:recipient_id)).to eq([ alice.id, bob.id ])
    end

    it 'stores mention metadata' do
      alice
      bob

      described_class.new(post: post_record).call

      notification = Notification.find_by!(recipient: alice)

      expect(notification.metadata).to include('topic_id' => topic.id, 'post_id' => post_record.id)
    end

    it 'publishes notification events' do
      alice
      bob

      described_class.new(post: post_record).call

      expect(redis_connection).to have_received(:publish).with("notifications:user:#{alice.id}", kind_of(String))
    end
  end
end
