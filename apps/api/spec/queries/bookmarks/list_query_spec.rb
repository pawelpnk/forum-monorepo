RSpec.describe Bookmarks::ListQuery do
  describe '#call' do
    subject(:result) { described_class.new(user: user).call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:post_author) { create(:user) }
    let(:lounge_author) { create(:user) }
    let(:old_topic) { create(:topic, title: 'Old topic') }
    let(:new_topic) { create(:topic, title: 'New topic') }
    let(:other_topic) { create(:topic, title: 'Other topic') }
    let(:post_bookmarkable) { create(:post, topic: new_topic, user: post_author) }
    let(:lounge_post_bookmarkable) { create(:lounge_post, user: lounge_author) }
    let(:old_bookmark) { create(:bookmark, user: user, bookmarkable: old_topic, created_at: 2.days.ago) }
    let(:new_bookmark) { create(:bookmark, user: user, bookmarkable: new_topic, created_at: 1.day.ago) }
    let(:post_bookmark) { create(:bookmark, user: user, bookmarkable: post_bookmarkable, created_at: 12.hours.ago) }
    let(:lounge_post_bookmark) { create(:bookmark, user: user, bookmarkable: lounge_post_bookmarkable, created_at: 6.hours.ago) }
    let(:other_bookmark) { create(:bookmark, user: other_user, bookmarkable: other_topic, created_at: Time.current) }

    before do
      old_bookmark
      new_bookmark
      post_bookmark
      lounge_post_bookmark
      other_bookmark
    end

    it 'returns current user bookmarks newest first' do # rubocop:disable RSpec/ExampleLength
      expect(result).to eq(
        [
          lounge_post_bookmark,
          post_bookmark,
          new_bookmark,
          old_bookmark
        ]
      )
      expect(result).not_to include(have_attributes(user: other_user))
    end

    it 'preloads topic for post bookmarkables' do
      post = result.find { |bookmark| bookmark.bookmarkable.is_a?(Post) }.bookmarkable

      expect(post.association(:topic)).to be_loaded
    end

    it 'preloads user for lounge post bookmarkables' do
      lounge_post = result.find { |bookmark| bookmark.bookmarkable.is_a?(LoungePost) }.bookmarkable

      expect(lounge_post.association(:user)).to be_loaded
    end
  end
end
