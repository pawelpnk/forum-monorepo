RSpec.describe Users::RecentTopicsQuery do
  describe '#call' do
    subject(:results) { described_class.new(user: user, limit: limit).call }

    let(:user) { create(:user) }
    let(:category) { create(:category, name: 'Backend') }
    let(:limit) { 10 }

    before do
      11.times do |index|
        create(
          :topic,
          user: user,
          category: category,
          title: "Topic #{index}",
          created_at: index.hours.ago
        )
      end
    end

    it 'returns recent topics newest first' do
      expect(results.first[:title]).to eq('Topic 0')
      expect(results.second[:title]).to eq('Topic 1')
    end

    it 'limits recent topics to 10 items' do
      expect(results.size).to eq(10)
    end
  end
end
