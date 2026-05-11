RSpec.describe LoungePosts::ListQuery do
  describe '#call' do
    it 'returns lounge posts newest first' do
      older_post = create(:lounge_post, created_at: 1.day.from_now)
      newer_post = create(:lounge_post, created_at: 2.days.from_now)

      results = described_class.new.call

      expect(results.first(2)).to eq([ newer_post, older_post ])
    end

    it 'orders by id descending when created_at is equal' do
      timestamp = 3.days.from_now
      first_post = create(:lounge_post, created_at: timestamp)
      second_post = create(:lounge_post, created_at: timestamp)

      results = described_class.new.call

      expect(results.first(2)).to eq([ second_post, first_post ])
    end

    it 'includes only LoungePost records' do
      lounge_post = create(:lounge_post)
      forum_post = create(:post)

      results = described_class.new.call

      expect(results).to include(lounge_post)
      expect(results).not_to include(forum_post)
      expect(results).to all(be_a(LoungePost))
    end
  end
end
