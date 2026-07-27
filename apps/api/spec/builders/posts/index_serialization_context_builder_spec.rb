RSpec.describe Posts::IndexSerializationContextBuilder do
  describe '#call' do
    subject(:result) do
      described_class.new(
        posts: posts,
        current_user: current_user
      ).call
    end

    let(:current_user) { create(:user) }
    let(:reacting_user) { current_user || create(:user) }
    let(:author) { create(:user) }
    let(:mentioned_user) { create(:user, username: 'mentioned_user') }
    let(:other_mentioned_user) { create(:user, username: 'other_user') }
    let(:topic) { create(:topic, user: author) }
    let(:first_post) { create(:post, topic: topic, user: author, body: 'Hello @mentioned_user') }
    let(:second_post) { create(:post, topic: topic, user: author, body: 'Hi @other_user and @missing_user') }
    let(:posts) { [ first_post, second_post ] }

    before do
      mentioned_user
      other_mentioned_user

      create(:reaction, reactable: first_post, kind: 'like')
      create(:reaction, reactable: first_post, kind: 'like')
      create(:reaction, reactable: first_post, kind: 'dislike')
      create(:reaction, reactable: second_post, user: reacting_user, kind: 'dislike')
      create(:bookmark, user: reacting_user, bookmarkable: second_post)
    end

    it 'returns serialization context keys' do
      expect(result.keys).to contain_exactly(
        :reaction_scores_by_post_id,
        :current_user_reactions_by_post_id,
        :bookmarked_post_ids_by_current_user,
        :mentioned_users_by_post_id
      )
    end

    it 'builds reaction scores by post id' do
      expect(result[:reaction_scores_by_post_id]).to include(
        first_post.id => 1,
        second_post.id => -1
      )
    end

    it 'builds current user reactions by post id' do
      expect(result[:current_user_reactions_by_post_id]).to eq(
        second_post.id => 'dislike'
      )
    end

    it 'builds bookmarked post ids for current user' do
      expect(result[:bookmarked_post_ids_by_current_user]).to eq(Set[second_post.id])
      expect(result[:bookmarked_post_ids_by_current_user]).to be_a(Set)
    end

    it 'builds mentioned users by post id' do # rubocop:disable RSpec/ExampleLength
      expect(result[:mentioned_users_by_post_id]).to eq(
        first_post.id => [
          {
            id: mentioned_user.id,
            username: 'mentioned_user'
          }
        ],
        second_post.id => [
          {
            id: other_mentioned_user.id,
            username: 'other_user'
          }
        ]
      )
    end

    context 'without current user' do
      let(:current_user) { nil }

      it 'returns empty current user reactions' do
        expect(result[:current_user_reactions_by_post_id]).to eq({})
      end

      it 'returns empty bookmarked post ids' do
        expect(result[:bookmarked_post_ids_by_current_user]).to eq(Set.new)
      end
    end
  end
end
