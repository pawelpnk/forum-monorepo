# rubocop:disable RSpec/ExampleLength, RSpec/MultipleExpectations
RSpec.describe Bookmarks::ItemBuilder do
  describe '#call' do
    let(:user) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:category) { create(:category) }
    let(:topic) { create(:topic, category: category, title: 'Saved topic') }

    it 'builds Topic item' do
      bookmark = create(:bookmark, user: user, bookmarkable: topic)

      result = described_class.new(bookmark: bookmark).call

      expect(result).to include(
        type: 'Topic',
        id: topic.id,
        title: 'Saved topic',
        excerpt: nil,
        url: "/topics/#{topic.id}/posts",
        bookmarked_at: bookmark.created_at
      )
    end

    it 'builds Post item' do
      post_record = create(:post, topic: topic, body: 'Saved forum post body')
      bookmark = create(:bookmark, user: user, bookmarkable: post_record)

      result = described_class.new(bookmark: bookmark).call

      expect(result).to include(
        type: 'Post',
        id: post_record.id,
        title: 'Post in Saved topic',
        excerpt: 'Saved forum post body',
        url: "/topics/#{topic.id}/posts#post-#{post_record.id}",
        bookmarked_at: bookmark.created_at
      )
    end

    it 'builds LoungePost item without exposing email' do
      lounge_post = create(:lounge_post, user: user, body: 'Saved lounge post body')
      bookmark = create(:bookmark, user: user, bookmarkable: lounge_post)

      result = described_class.new(bookmark: bookmark).call

      expect(result).to include(
        type: 'LoungePost',
        id: lounge_post.id,
        title: 'Lounge post by alice',
        excerpt: 'Saved lounge post body',
        url: "/lounge#lounge-post-#{lounge_post.id}",
        bookmarked_at: bookmark.created_at
      )
      expect(result.values).not_to include('alice@example.com')
    end

    it 'builds LoungeReply item' do
      lounge_post = create(:lounge_post)
      lounge_reply = create(:lounge_reply, lounge_post: lounge_post, body: 'Saved lounge reply body')
      bookmark = create(:bookmark, user: user, bookmarkable: lounge_reply)

      result = described_class.new(bookmark: bookmark).call

      expect(result).to include(
        type: 'LoungeReply',
        id: lounge_reply.id,
        title: 'Lounge reply',
        excerpt: 'Saved lounge reply body',
        url: "/lounge#lounge-reply-#{lounge_reply.id}",
        bookmarked_at: bookmark.created_at
      )
    end

    it 'raises for unsupported bookmarkable' do
      bookmark = Bookmark.new(user: user, bookmarkable: category, created_at: Time.current)

      expect { described_class.new(bookmark: bookmark).call }.to raise_error(
        ArgumentError,
        'Unsupported bookmarkable: Category'
      )
    end
  end
end
# rubocop:enable RSpec/ExampleLength, RSpec/MultipleExpectations
