# rubocop:disable RSpec/ExampleLength, RSpec/MultipleExpectations
RSpec.describe Bookmarks::GroupedResponseBuilder do
  describe '#call' do
    let(:user) { create(:user) }
    let(:topic) { create(:topic, title: 'Saved topic') }
    let(:post_record) { create(:post, topic: topic, body: 'Saved forum post body') }
    let(:lounge_post) { create(:lounge_post, body: 'Saved lounge post body') }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, body: 'Saved lounge reply body') }

    it 'groups bookmarks by bookmarkable type with item response shape' do
      topic_bookmark = create(:bookmark, user: user, bookmarkable: topic)
      create(:bookmark, user: user, bookmarkable: post_record)
      create(:bookmark, user: user, bookmarkable: lounge_post)
      create(:bookmark, user: user, bookmarkable: lounge_reply)

      result = described_class.new(bookmarks: user.bookmarks.includes(:bookmarkable)).call

      expect(result[:topics].first).to include(
        type: 'Topic',
        id: topic.id,
        title: 'Saved topic',
        excerpt: nil,
        url: "/topics/#{topic.id}/posts",
        bookmarked_at: topic_bookmark.created_at
      )
      expect(result[:posts].first).to include(type: 'Post')
      expect(result[:lounge_posts].first).to include(type: 'LoungePost')
      expect(result[:lounge_replies].first).to include(type: 'LoungeReply')
    end
  end
end
# rubocop:enable RSpec/ExampleLength, RSpec/MultipleExpectations
