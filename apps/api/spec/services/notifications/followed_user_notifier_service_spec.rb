RSpec.describe Notifications::FollowedUserNotifierService do
  describe '#call' do
    subject(:notify_followers) { service.call }

    let(:service) { described_class.new(notifiable: notifiable) }
    let(:category) { create(:category) }
    let(:actor) { create(:user, username: 'actor') }
    let(:follower) { create(:user, username: 'follower') }
    let(:second_follower) { create(:user, username: 'second_follower') }
    let(:other_user) { create(:user, username: 'other') }
    let(:topic) { create(:topic, category: category, user: actor) }
    let(:user_follow) { create(:user_follow, follower: follower, followed: actor) }
    let(:notifiable) { post_record }
    let(:post_record) { create(:post, topic: topic, user: actor) }
    let(:lounge_post) { create(:lounge_post, user: actor) }
    let(:forum_post_metadata) do
      {
        'post_id' => post_record.id,
        'topic_id' => topic.id,
        'post_page' => 1,
        'target_url' => "/topics/#{topic.id}/posts?page=1#post-#{post_record.id}",
        'actor_username' => 'actor',
        'target_type' => 'forum_post'
      }
    end
    let(:lounge_post_metadata) do
      {
        'lounge_post_id' => lounge_post.id,
        'actor_username' => 'actor',
        'target_type' => 'lounge_post'
      }
    end

    before do
      allow(Notifications::Publisher).to receive(:publish_created)
    end

    context 'with a forum post' do
      let(:notification) { Notification.find_by!(recipient: follower, kind: 'followed_user_post') }

      before do
        user_follow
        notify_followers
      end

      it 'creates notification metadata for the follower' do
        expect(notification.actor).to eq(actor)
        expect(notification.notifiable).to eq(post_record)
        expect(notification.metadata).to include(forum_post_metadata)
      end

      it 'does not notify actor or unrelated users' do
        expect(Notification.where(recipient: actor, kind: 'followed_user_post')).to be_empty
        expect(Notification.where(recipient: other_user, kind: 'followed_user_post')).to be_empty
      end

      it 'publishes created notification' do
        expect(Notifications::Publisher).to have_received(:publish_created).with(notification)
      end
    end

    context 'with a forum post on the second page' do
      let(:notification) { Notification.find_by!(recipient: follower, kind: 'followed_user_post') }
      let(:previous_posts) { create_list(:post, 20, topic: topic, user: actor) }
      let(:post_record) do
        previous_posts
        create(:post, topic: topic, user: actor)
      end

      before do
        user_follow
        notify_followers
      end

      it 'creates metadata with the correct target URL' do
        expect(notification.metadata).to include(
          'post_page' => 2,
          'target_url' => "/topics/#{topic.id}/posts?page=2#post-#{post_record.id}"
        )
      end
    end

    context 'with a lounge post' do
      let(:notifiable) { lounge_post }
      let(:notification) { Notification.find_by!(recipient: follower, kind: 'followed_user_post') }

      before do
        user_follow
        notify_followers
      end

      it 'creates notification metadata for the follower' do
        expect(notification.actor).to eq(actor)
        expect(notification.notifiable).to eq(lounge_post)
        expect(notification.metadata).to include(lounge_post_metadata)
      end

      it 'does not notify actor' do
        expect(Notification.where(recipient: actor, kind: 'followed_user_post')).to be_empty
      end

      it 'publishes created notification' do
        expect(Notifications::Publisher).to have_received(:publish_created).with(notification)
      end
    end

    it 'does not notify users who no longer follow the actor' do
      user_follow
      user_follow.destroy!

      notify_followers

      expect(Notification.where(recipient: follower, kind: 'followed_user_post')).to be_empty
      expect(Notifications::Publisher).not_to have_received(:publish_created)
    end

    it 'is idempotent' do
      user_follow

      service.call
      service.call

      expect(Notification.where(recipient: follower, notifiable: post_record, kind: 'followed_user_post').count).to eq(1)
    end

    it 'builds metadata once for multiple follower notifications' do
      user_follow
      create(:user_follow, follower: second_follower, followed: actor)
      allow(Notifications::FollowedUserMetadataBuilder).to receive(:new).and_call_original

      notify_followers

      expect(Notifications::FollowedUserMetadataBuilder).to have_received(:new).with(notifiable: post_record).once
    end
  end
end
