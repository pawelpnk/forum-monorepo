RSpec.describe Subscriptions::LatestRepliesByLoungePostIdQuery do
  describe '#call' do
    subject(:result) { described_class.new(lounge_post_ids: lounge_post_ids).call }

    let(:lounge_post) { create(:lounge_post) }
    let(:other_lounge_post) { create(:lounge_post) }
    let(:lounge_post_ids) { [ lounge_post.id, other_lounge_post.id ] }

    context 'when lounge post ids are empty' do
      let(:lounge_post_ids) { [] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end

    it 'returns the latest reply per lounge post id' do
      create(:lounge_reply, lounge_post: lounge_post, created_at: 2.days.ago)
      latest_lounge_reply = create(:lounge_reply, lounge_post: lounge_post, created_at: 1.hour.ago)
      latest_other_lounge_reply = create(:lounge_reply, lounge_post: other_lounge_post, created_at: 3.hours.ago)

      expect(result).to eq(
        lounge_post.id => latest_lounge_reply,
        other_lounge_post.id => latest_other_lounge_reply
      )
    end

    it 'picks the higher id when replies have the same created_at' do
      created_at = 1.hour.ago
      create(:lounge_reply, lounge_post: lounge_post, created_at: created_at)
      higher_id_reply = create(:lounge_reply, lounge_post: lounge_post, created_at: created_at)

      expect(result).to eq(lounge_post.id => higher_id_reply)
    end

    it 'ignores replies from other lounge posts' do
      other_lounge_reply = create(:lounge_reply, lounge_post: other_lounge_post, created_at: 1.hour.ago)

      expect(result).to eq(other_lounge_post.id => other_lounge_reply)
    end
  end
end
