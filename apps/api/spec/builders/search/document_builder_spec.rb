RSpec.describe Search::DocumentBuilder do
  describe '#call' do
    let(:author) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:category) { create(:category, name: 'General') }
    let(:topic) { create(:topic, category: category, user: author, title: 'Welcome') }
    let(:post_record) { create(:post, topic: topic, user: author, body: 'Forum body') }
    let(:lounge_post) { create(:lounge_post, user: author, body: 'Lounge body') }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, user: author, body: 'Reply body') }

    it 'builds user document' do
      document = described_class.new(author).call

      expect(document).to include(type: 'user', document_id: "user:#{author.id}", record_id: author.id)
      expect(document).to include(title: 'alice', body: '', author_username: 'alice', url: '/users/alice')
    end

    it 'builds topic document' do
      document = described_class.new(topic).call

      expect(document).to include(type: 'topic', document_id: "topic:#{topic.id}", record_id: topic.id)
      expect(document).to include(title: 'Welcome', body: '', author_username: 'alice', url: "/topics/#{topic.id}/posts")
    end

    it 'builds forum post document' do
      document = described_class.new(post_record).call

      expect(document).to include(type: 'forum_post', document_id: "forum_post:#{post_record.id}")
      expect(document).to include(title: 'Post in Welcome', body: 'Forum body')
      expect(document).to include(author_username: 'alice', url: "/topics/#{topic.id}/posts#post-#{post_record.id}")
    end

    it 'builds lounge post document' do
      document = described_class.new(lounge_post).call

      expect(document).to include(type: 'lounge_post', document_id: "lounge_post:#{lounge_post.id}")
      expect(document).to include(title: 'Lounge post by alice', body: 'Lounge body')
      expect(document).to include(author_username: 'alice', url: "/lounge#lounge-post-#{lounge_post.id}")
    end

    it 'builds lounge reply document' do
      document = described_class.new(lounge_reply).call

      expect(document).to include(type: 'lounge_reply', document_id: "lounge_reply:#{lounge_reply.id}")
      expect(document).to include(title: 'Reply in lounge post', body: 'Reply body')
      expect(document).to include(author_username: 'alice', url: "/lounge#lounge-reply-#{lounge_reply.id}")
    end

    it 'includes created_at from the record' do
      document = described_class.new(lounge_post).call

      expect(document[:created_at]).to eq(lounge_post.created_at)
    end

    it 'raises for unsupported record' do
      expect { described_class.new(Object.new).call }.to raise_error(ArgumentError, 'Unsupported search record: Object')
    end
  end
end
