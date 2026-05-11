RSpec.describe LoungePosts::RepliesQuery do
  describe '#call' do
    let(:lounge_post) { create(:lounge_post) }
    let(:other_lounge_post) { create(:lounge_post) }
    let(:author) { create(:user) }

    it 'returns replies for the given lounge post only' do
      selected_reply = create(:lounge_reply, lounge_post: lounge_post, user: author)
      create(:lounge_reply, lounge_post: other_lounge_post, user: author)

      results = described_class.new(lounge_post: lounge_post).call

      expect(results).to eq([ selected_reply ])
    end

    it 'orders by created_at ascending' do
      second_reply = create(:lounge_reply, lounge_post: lounge_post, created_at: 5.minutes.ago)
      first_reply = create(:lounge_reply, lounge_post: lounge_post, created_at: 10.minutes.ago)

      results = described_class.new(lounge_post: lounge_post).call

      expect(results).to eq([ first_reply, second_reply ])
    end

    it 'orders by id ascending when created_at is equal' do
      timestamp = Time.zone.parse('2026-05-10 10:00:00')
      first_reply = create(:lounge_reply, lounge_post: lounge_post, created_at: timestamp)
      second_reply = create(:lounge_reply, lounge_post: lounge_post, created_at: timestamp)

      results = described_class.new(lounge_post: lounge_post).call

      expect(results).to eq([ first_reply, second_reply ])
    end

    it 'does not return replies from another lounge post' do
      create(:lounge_reply, lounge_post: other_lounge_post, user: author)

      results = described_class.new(lounge_post: lounge_post).call

      expect(results).to be_empty
    end
  end
end
