RSpec.describe Bookmarks::ItemBuilder do
  describe '#call' do
    subject(:result) { described_class.new(bookmark: bookmark).call }

    let(:user) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:category) { create(:category) }
    let(:topic) { create(:topic, category: category, title: 'Saved topic') }
    let(:bookmark) { create(:bookmark, user: user, bookmarkable: bookmarkable) }

    context 'with a topic bookmark' do
      let(:bookmarkable) { topic }
      let(:expected_item) do
        {
          type: 'Topic',
          id: topic.id,
          title: 'Saved topic',
          excerpt: nil,
          url: "/topics/#{topic.id}/posts",
          bookmarked_at: bookmark.created_at
        }
      end

      it 'builds Topic item' do
        expect(result).to include(expected_item)
      end
    end

    context 'with a post bookmark' do
      let(:bookmarkable) { post_record }
      let(:post_record) { create(:post, topic: topic, body: 'Saved forum post body') }
      let(:expected_item) do
        {
          type: 'Post',
          id: post_record.id,
          title: 'Post in Saved topic',
          excerpt: 'Saved forum post body',
          url: "/topics/#{topic.id}/posts?page=1#post-#{post_record.id}",
          bookmarked_at: bookmark.created_at
        }
      end

      it 'builds Post item' do
        expect(result).to include(expected_item)
      end
    end

    context 'with a lounge post bookmark' do
      let(:bookmarkable) { lounge_post }
      let(:lounge_post) { create(:lounge_post, user: user, body: 'Saved lounge post body') }
      let(:expected_item) do
        {
          type: 'LoungePost',
          id: lounge_post.id,
          title: 'Lounge post by alice',
          excerpt: 'Saved lounge post body',
          url: "/lounge/posts/#{lounge_post.id}",
          bookmarked_at: bookmark.created_at
        }
      end

      it 'builds LoungePost item without exposing email' do
        expect(result).to include(expected_item)
        expect(result.values).not_to include('alice@example.com')
      end
    end

    context 'with a lounge reply bookmark' do
      let(:bookmarkable) { lounge_reply }
      let(:lounge_post) { create(:lounge_post) }
      let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, body: 'Saved lounge reply body') }
      let(:expected_item) do
        {
          type: 'LoungeReply',
          id: lounge_reply.id,
          title: 'Lounge reply',
          excerpt: 'Saved lounge reply body',
          url: "/lounge/posts/#{lounge_post.id}#lounge-reply-#{lounge_reply.id}",
          bookmarked_at: bookmark.created_at
        }
      end

      it 'builds LoungeReply item' do
        expect(result).to include(expected_item)
      end
    end

    context 'with an unsupported bookmarkable' do
      let(:bookmark) { Bookmark.new(user: user, bookmarkable: category, created_at: Time.current) }

      it 'raises for unsupported bookmarkable' do
        expect { result }.to raise_error(
          ArgumentError,
          'Unsupported bookmarkable: Category'
        )
      end
    end
  end
end
