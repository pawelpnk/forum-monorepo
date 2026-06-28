RSpec.describe Users::RecentPostsQuery do
  describe '#call' do
    subject(:results) { described_class.new(user: user, limit: limit).call.to_a }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:category) { create(:category, name: 'Backend') }
    let(:topic) { create(:topic, user: user, category: category, title: 'Main topic') }
    let(:limit) { 10 }

    it 'returns posts, not hashes' do
      post_record = create(:post, user: user, topic: topic)

      expect(results).to eq([ post_record ])
      expect(results.first).to be_a(Post)
      expect(results.first).not_to be_a(Hash)
    end

    it 'includes topic and category' do
      create(:post, user: user, topic: topic)

      expect(results.first.association(:topic)).to be_loaded
      expect(results.first.topic.association(:category)).to be_loaded
    end

    it 'includes reactions for reaction score without extra count queries' do
      post_record = create(:post, user: user, topic: topic)
      create(:reaction, user: other_user, reactable: post_record, kind: 'like')

      expect(results.first.association(:reactions)).to be_loaded
      expect(results.first.reaction_score).to eq(1)
    end

    it 'orders by created at desc and id desc' do
      older_post = create(:post, user: user, topic: topic, created_at: 2.hours.ago)
      newer_first_post = create(:post, user: user, topic: topic, created_at: 1.hour.ago)
      newer_second_post = create(:post, user: user, topic: topic, created_at: 1.hour.ago)

      expect(results).to eq([ newer_second_post, newer_first_post, older_post ])
    end

    it 'applies limit' do
      create_list(:post, 11, user: user, topic: topic)

      expect(results.size).to eq(10)
    end
  end
end
