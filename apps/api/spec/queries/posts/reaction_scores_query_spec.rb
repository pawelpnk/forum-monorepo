RSpec.describe Posts::ReactionScoresQuery do
  describe '#call' do
    subject(:result) { described_class.new(post_ids: post_ids).call }

    let(:first_post) { create(:post) }
    let(:second_post) { create(:post) }
    let(:post_without_reactions) { create(:post) }
    let(:lounge_post) { create(:lounge_post) }
    let(:post_ids) { [ first_post.id, second_post.id, post_without_reactions.id ] }

    before do
      create(:reaction, reactable: first_post, kind: 'like')
      create(:reaction, reactable: first_post, kind: 'like')
      create(:reaction, reactable: first_post, kind: 'dislike')
      create(:reaction, reactable: second_post, kind: 'dislike')
      create(:reaction, reactable: lounge_post, kind: 'like')
    end

    it 'returns score per post id' do
      expect(result).to eq(
        first_post.id => 1,
        second_post.id => -1,
        post_without_reactions.id => 0
      )
    end

    context 'without post ids' do
      let(:post_ids) { [] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end
  end
end
