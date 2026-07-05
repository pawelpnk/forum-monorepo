RSpec.describe Notifications::FollowedUserMetadataBuilder do
  describe '#call' do
    subject(:metadata) { described_class.new(notifiable: notifiable).call }

    let(:actor) { create(:user, username: 'actor') }
    let(:category) { create(:category) }
    let(:topic) { create(:topic, category: category, user: actor) }
    let(:post_record) { create(:post, topic: topic, user: actor) }
    let(:lounge_post) { create(:lounge_post, user: actor) }
    let(:notifiable) { post_record }
    let(:forum_post_metadata) do
      {
        post_id: post_record.id,
        topic_id: topic.id,
        post_page: 1,
        target_url: "/topics/#{topic.id}/posts?page=1#post-#{post_record.id}",
        actor_username: 'actor',
        target_type: 'forum_post'
      }
    end

    context 'with a forum post' do
      it 'builds Post metadata' do
        expect(metadata).to eq(forum_post_metadata)
      end
    end

    context 'with a forum post on the second page' do
      let(:previous_posts) { create_list(:post, 20, topic: topic, user: actor) }
      let(:notifiable) do
        previous_posts
        create(:post, topic: topic, user: actor)
      end

      it 'calculates post page and target URL' do
        expect(metadata).to include(
          post_page: 2,
          target_url: "/topics/#{topic.id}/posts?page=2#post-#{notifiable.id}"
        )
      end
    end

    context 'with a lounge post' do
      let(:notifiable) { lounge_post }

      it 'builds LoungePost metadata' do
        expect(metadata).to eq(
          lounge_post_id: lounge_post.id,
          actor_username: 'actor',
          target_type: 'lounge_post'
        )
      end
    end

    context 'with another actor' do
      let(:actor) { create(:user, username: 'followed_actor') }

      it 'uses actor username from notifiable user' do
        expect(metadata[:actor_username]).to eq('followed_actor')
      end
    end
  end
end
