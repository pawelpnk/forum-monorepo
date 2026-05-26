RSpec.describe Notifications::MentionMetadataBuilder do
  describe '#call' do
    subject(:metadata) { described_class.new(notifiable: notifiable).call }

    let(:author) { create(:user, username: 'author', email: 'author@example.com') }
    let(:topic) { create(:topic, user: author) }
    let(:post_record) { create(:post, topic: topic, user: author, body: 'Hello from a post') }
    let(:lounge_post) { create(:lounge_post, user: author, body: 'Hello from the lounge') }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, user: author, body: 'Hello from a reply') }
    let(:notifiable) { post_record }
    let(:post_metadata) do
      {
        topic_id: topic.id,
        post_id: post_record.id,
        post_page: 1,
        target_url: "/topics/#{topic.id}/posts?page=1#post-#{post_record.id}",
        excerpt: 'Hello from a post',
        actor_username: 'author'
      }
    end
    let(:lounge_post_metadata) do
      {
        lounge_post_id: lounge_post.id,
        excerpt: 'Hello from the lounge',
        actor_username: 'author',
        target_type: 'lounge_post'
      }
    end
    let(:lounge_reply_metadata) do
      {
        lounge_post_id: lounge_post.id,
        lounge_reply_id: lounge_reply.id,
        excerpt: 'Hello from a reply',
        actor_username: 'author',
        target_type: 'lounge_reply'
      }
    end

    context 'with a forum post' do
      let(:notifiable) { post_record }

      it 'builds Post metadata' do
        expect(metadata).to eq(post_metadata)
      end
    end

    context 'with a forum post on the second page' do
      let(:previous_posts) { create_list(:post, 20, topic: topic, user: author) }
      let(:notifiable) { post_record }

      it 'includes the correct target page URL' do
        previous_posts

        expect(metadata).to include(
          post_page: 2,
          target_url: "/topics/#{topic.id}/posts?page=2#post-#{post_record.id}"
        )
      end
    end

    context 'with a lounge post' do
      let(:notifiable) { lounge_post }

      it 'builds LoungePost metadata' do
        expect(metadata).to eq(lounge_post_metadata)
      end
    end

    context 'with a lounge reply' do
      let(:notifiable) { lounge_reply }

      it 'builds LoungeReply metadata' do
        expect(metadata).to eq(lounge_reply_metadata)
      end
    end

    context 'with an unsupported notifiable record' do
      let(:notifiable) { Object.new }

      it 'returns an empty hash' do
        expect(metadata).to eq({})
      end
    end

    context 'with a long body' do
      let(:long_body) { 'a' * 130 }
      let(:notifiable) { create(:lounge_post, user: author, body: long_body) }

      it 'truncates excerpt to 120 characters' do
        expect(metadata[:excerpt]).to eq(long_body.truncate(120))
        expect(metadata[:excerpt].length).to eq(120)
      end
    end

    context 'with another actor' do
      let(:actor) { create(:user, username: 'notifiable_actor', email: 'notifiable-actor@example.com') }
      let(:notifiable) { create(:lounge_post, user: actor) }

      it 'uses actor username from notifiable user' do
        expect(metadata[:actor_username]).to eq('notifiable_actor')
      end
    end
  end
end
