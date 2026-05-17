RSpec.describe Mentions::PostMentionNotifierService do
  describe '#call' do
    subject(:notify_mentions) { service.call }

    let(:service) { described_class.new(post: post_record) }
    let(:publisher) { instance_double(Notifications::Publisher, publish_created: true) }
    let(:author) { create(:user, username: 'author', email: 'author@example.com') }
    let(:alice) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:bob) { create(:user, username: 'bob', email: 'bob@example.com') }
    let(:topic) { create(:topic, user: author) }
    let(:post_record) { create(:post, topic: topic, user: author, body: 'Hi @alice and @bob and @alice') }
    let(:mentioned_users) { [ alice, bob ] }

    before do
      allow(Notifications::CreateMentionNotificationsJob).to receive(:perform_async)
      allow(Notifications::Publisher).to receive(:new).and_return(publisher)
    end

    it 'creates one mention notification per unique valid mentioned user' do
      mentioned_users

      expect { notify_mentions }.to change(Notification, :count).by(2)
    end

    it 'sets the mentioned users as recipients' do
      mentioned_users

      notify_mentions

      expect(post_record.notifications.order(:id).pluck(:recipient_id)).to eq([ alice.id, bob.id ])
    end

    it 'stores mention metadata' do
      mentioned_users

      notify_mentions

      notification = Notification.find_by!(recipient: alice)

      expect(notification.metadata).to include('topic_id' => topic.id, 'post_id' => post_record.id)
    end

    it 'publishes notification events' do
      mentioned_users

      notify_mentions

      notification = Notification.find_by!(recipient: alice)

      expect(publisher).to have_received(:publish_created).with(notification)
    end
  end
end
