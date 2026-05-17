RSpec.describe LoungePosts::RepliesQuery do
  describe '#call' do
    subject(:results) { described_class.new(lounge_post: lounge_post).call }

    let(:lounge_post) { create(:lounge_post) }
    let(:other_lounge_post) { create(:lounge_post) }
    let(:author) { create(:user) }

    context 'when replies exist for multiple lounge posts' do
      let(:selected_reply) { create(:lounge_reply, lounge_post: lounge_post, user: author) }
      let(:other_reply) { create(:lounge_reply, lounge_post: other_lounge_post, user: author) }

      it 'returns replies for the given lounge post only' do
        selected_reply
        other_reply

        expect(results).to eq([ selected_reply ])
      end
    end

    context 'when replies have different timestamps' do
      let(:second_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: 5.minutes.ago) }
      let(:first_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: 10.minutes.ago) }

      it 'orders by created_at ascending' do
        second_reply
        first_reply

        expect(results).to eq([ first_reply, second_reply ])
      end
    end

    context 'when replies have the same timestamp' do
      let(:timestamp) { Time.zone.parse('2026-05-10 10:00:00') }
      let(:first_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: timestamp) }
      let(:second_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: timestamp) }

      it 'orders by id ascending' do
        first_reply
        second_reply

        expect(results).to eq([ first_reply, second_reply ])
      end
    end

    context 'when only another lounge post has replies' do
      let(:other_reply) { create(:lounge_reply, lounge_post: other_lounge_post, user: author) }

      it 'does not return replies from another lounge post' do
        other_reply

        expect(results).to be_empty
      end
    end
  end
end
