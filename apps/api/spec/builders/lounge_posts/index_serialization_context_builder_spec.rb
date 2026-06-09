RSpec.describe LoungePosts::IndexSerializationContextBuilder do
  describe '#call' do
    subject(:result) do
      described_class.new(
        lounge_posts: lounge_posts,
        current_user: current_user
      ).call
    end

    let(:current_user) { create(:user) }
    let(:records_user) { current_user || create(:user) }
    let(:author) { create(:user) }
    let(:mentioned_user) { create(:user, username: 'mentioned_user') }
    let(:other_mentioned_user) { create(:user, username: 'other_user') }
    let(:first_lounge_post) { create(:lounge_post, user: author, body: 'Hello @mentioned_user') }
    let(:second_lounge_post) { create(:lounge_post, user: author, body: 'Hi @other_user and @missing_user') }
    let(:lounge_posts) { [ first_lounge_post, second_lounge_post ] }

    before do
      mentioned_user
      other_mentioned_user

      create(:bookmark, user: records_user, bookmarkable: first_lounge_post)
      create(:subscription, user: records_user, subscribable: second_lounge_post)
    end

    it 'builds bookmarked lounge post ids for current user' do
      expect(result[:bookmarked_lounge_post_ids_by_current_user]).to eq(
        first_lounge_post.id => true
      )
    end

    it 'builds subscribed lounge post ids for current user' do
      expect(result[:subscribed_lounge_post_ids_by_current_user]).to eq(
        second_lounge_post.id => true
      )
    end

    it 'builds mentioned users by lounge post id' do # rubocop:disable RSpec/ExampleLength
      expect(result[:mentioned_users_by_lounge_post_id]).to eq(
        first_lounge_post.id => [
          {
            id: mentioned_user.id,
            username: 'mentioned_user'
          }
        ],
        second_lounge_post.id => [
          {
            id: other_mentioned_user.id,
            username: 'other_user'
          }
        ]
      )
    end

    context 'without current user' do
      let(:current_user) { nil }

      it 'returns empty bookmarked lounge post ids' do
        expect(result[:bookmarked_lounge_post_ids_by_current_user]).to eq({})
      end

      it 'returns empty subscribed lounge post ids' do
        expect(result[:subscribed_lounge_post_ids_by_current_user]).to eq({})
      end
    end

    context 'without lounge posts' do
      let(:lounge_posts) { [] }

      it 'returns empty bookmarked lounge post ids' do
        expect(result[:bookmarked_lounge_post_ids_by_current_user]).to eq({})
      end

      it 'returns empty subscribed lounge post ids' do
        expect(result[:subscribed_lounge_post_ids_by_current_user]).to eq({})
      end

      it 'returns empty mentioned users' do
        expect(result[:mentioned_users_by_lounge_post_id]).to eq({})
      end
    end
  end
end
