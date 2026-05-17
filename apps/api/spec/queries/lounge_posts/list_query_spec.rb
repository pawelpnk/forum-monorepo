RSpec.describe LoungePosts::ListQuery do
  describe '#call' do
    subject(:results) { described_class.new.call }

    context 'when posts have different timestamps' do
      let(:older_post) { create(:lounge_post, created_at: 1.day.from_now) }
      let(:newer_post) { create(:lounge_post, created_at: 2.days.from_now) }

      it 'returns lounge posts newest first' do
        older_post
        newer_post

        expect(results.first(2)).to eq([ newer_post, older_post ])
      end
    end

    context 'when posts have the same timestamp' do
      let(:timestamp) { 3.days.from_now }
      let(:first_post) { create(:lounge_post, created_at: timestamp) }
      let(:second_post) { create(:lounge_post, created_at: timestamp) }

      it 'orders by id descending' do
        first_post
        second_post

        expect(results.first(2)).to eq([ second_post, first_post ])
      end
    end

    context 'when other post records exist' do
      let(:lounge_post) { create(:lounge_post) }
      let(:forum_post) { create(:post) }

      it 'includes only LoungePost records' do
        lounge_post
        forum_post

        expect(results).to include(lounge_post)
        expect(results).not_to include(forum_post)
        expect(results).to all(be_a(LoungePost))
      end
    end
  end
end
