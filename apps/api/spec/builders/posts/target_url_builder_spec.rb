RSpec.describe Posts::TargetUrlBuilder do
  describe '#call' do
    subject(:result) { described_class.new(post: post_record).call }

    let(:topic) { create(:topic) }
    let(:previous_posts) { create_list(:post, 20, topic: topic) }
    let(:post_record) { create(:post, topic: topic) }

    it 'includes the topic id' do
      expect(result).to include("/topics/#{topic.id}/posts")
    end

    it 'includes the page query param' do
      previous_posts

      expect(result).to include('page=2')
    end

    it 'includes the post hash' do
      expect(result).to end_with("#post-#{post_record.id}")
    end
  end
end
