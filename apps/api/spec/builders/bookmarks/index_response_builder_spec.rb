RSpec.describe Bookmarks::IndexResponseBuilder do
  describe '#call' do
    subject(:result) { described_class.new(user: user).call }

    let(:user) { create(:user) }
    let(:topic) { create(:topic, title: 'Saved topic') }
    let(:post_record) { create(:post, topic: topic, body: 'Saved forum post body') }
    let(:lounge_post) { create(:lounge_post, body: 'Saved lounge post body') }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, body: 'Saved lounge reply body') }
    let(:topic_bookmark) { create(:bookmark, user: user, bookmarkable: topic) }
    let(:post_bookmark) { create(:bookmark, user: user, bookmarkable: post_record) }
    let(:lounge_post_bookmark) { create(:bookmark, user: user, bookmarkable: lounge_post) }
    let(:lounge_reply_bookmark) { create(:bookmark, user: user, bookmarkable: lounge_reply) }
    let(:expected_topic_item) do
      {
        type: 'Topic',
        id: topic.id,
        title: 'Saved topic',
        excerpt: nil,
        url: "/topics/#{topic.id}/posts",
        bookmarked_at: topic_bookmark.created_at
      }
    end

    before do
      topic_bookmark
      post_bookmark
      lounge_post_bookmark
      lounge_reply_bookmark
    end

    it 'calls the bookmarks list query with user' do
      allow(Bookmarks::ListQuery).to receive(:new).and_call_original

      result

      expect(Bookmarks::ListQuery).to have_received(:new).with(user: user)
    end

    it 'groups bookmarks by bookmarkable type with item response shape' do
      expect(result[:topics].first).to include(expected_topic_item)
      expect(result[:posts].first).to include(type: 'Post')
      expect(result[:lounge_posts].first).to include(type: 'LoungePost')
      expect(result[:lounge_replies].first).to include(type: 'LoungeReply')
    end
  end
end
