RSpec.describe Users::RecentTopicsQuery do
  describe '#call' do
    subject(:results) { described_class.new(user: user, limit: limit).call.to_a }

    let(:user) { create(:user) }
    let(:category) { create(:category, name: 'Backend') }
    let(:limit) { 10 }

    it 'returns topics, not hashes' do
      topic = create(:topic, user: user, category: category)

      expect(results).to eq([ topic ])
      expect(results.first).to be_a(Topic)
      expect(results.first).not_to be_a(Hash)
    end

    it 'includes category' do
      create(:topic, user: user, category: category)

      expect(results.first.association(:category)).to be_loaded
    end

    it 'orders by created at desc and id desc' do
      older_topic = create(:topic, user: user, category: category, created_at: 2.hours.ago)
      newer_first_topic = create(:topic, user: user, category: category, created_at: 1.hour.ago)
      newer_second_topic = create(:topic, user: user, category: category, created_at: 1.hour.ago)

      expect(results).to eq([ newer_second_topic, newer_first_topic, older_topic ])
    end

    it 'applies limit' do
      create_list(:topic, 11, user: user, category: category)

      expect(results.size).to eq(10)
    end
  end
end
