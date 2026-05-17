RSpec.describe Users::RecentPostsQuery do
  describe '#call' do
    subject(:results) do
      described_class.new(
        user: user,
        limit: limit,
        excerpt_length: excerpt_length
      ).call
    end

    let(:user) { create(:user) }
    let(:category) { create(:category, name: 'Backend') }
    let(:topic) { create(:topic, user: user, category: category, title: 'Main topic') }
    let(:limit) { 10 }
    let(:excerpt_length) { 160 }

    before do
      11.times do |index|
        post = create(
          :post,
          user: user,
          topic: topic,
          body: "Post body #{index} #{'x' * 200}",
          created_at: index.hours.ago
        )

        create(:reaction, user: create(:user), reactable: post, kind: 'like') if index.zero?
      end
    end

    it 'returns recent posts newest first' do
      expect(results.first[:excerpt]).to start_with('Post body 0')
      expect(results.second[:excerpt]).to start_with('Post body 1')
    end

    it 'limits recent posts to 10 items' do
      expect(results.size).to eq(10)
    end

    it 'includes excerpt and reaction_score' do
      expect(results.first[:excerpt].length).to be <= excerpt_length
      expect(results.first[:reaction_score]).to eq(1)
    end
  end
end
