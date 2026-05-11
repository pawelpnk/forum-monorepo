RSpec.describe Notifications::MentionMetadataBuilder do
  describe '#call' do
    let(:author) { create(:user, username: 'author', email: 'author@example.com') }
    let(:topic) { create(:topic, user: author) }
    let(:post_record) { create(:post, topic: topic, user: author, body: 'Hello from a post') }
    let(:lounge_post) { create(:lounge_post, user: author, body: 'Hello from the lounge') }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, user: author, body: 'Hello from a reply') }
    let(:post_metadata) do
      {
        topic_id: topic.id,
        post_id: post_record.id,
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

    it 'builds Post metadata' do
      metadata = described_class.new(notifiable: post_record).call

      expect(metadata).to eq(post_metadata)
    end

    it 'builds LoungePost metadata' do
      metadata = described_class.new(notifiable: lounge_post).call

      expect(metadata).to eq(lounge_post_metadata)
    end

    it 'builds LoungeReply metadata' do
      metadata = described_class.new(notifiable: lounge_reply).call

      expect(metadata).to eq(lounge_reply_metadata)
    end

    it 'returns an empty hash for unsupported notifiable records' do
      metadata = described_class.new(notifiable: Object.new).call

      expect(metadata).to eq({})
    end

    it 'truncates excerpt to 120 characters' do
      long_body = 'a' * 130
      lounge_post = create(:lounge_post, user: author, body: long_body)

      metadata = described_class.new(notifiable: lounge_post).call

      expect(metadata[:excerpt]).to eq(long_body.truncate(120))
      expect(metadata[:excerpt].length).to eq(120)
    end

    it 'uses actor username from notifiable user' do
      actor = create(:user, username: 'notifiable_actor', email: 'notifiable-actor@example.com')
      lounge_post = create(:lounge_post, user: actor)

      metadata = described_class.new(notifiable: lounge_post).call

      expect(metadata[:actor_username]).to eq('notifiable_actor')
    end
  end
end
