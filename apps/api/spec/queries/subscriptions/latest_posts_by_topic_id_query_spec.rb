RSpec.describe Subscriptions::LatestPostsByTopicIdQuery do
  describe '#call' do
    subject(:result) { described_class.new(topic_ids: topic_ids).call }

    let(:topic) { create(:topic) }
    let(:other_topic) { create(:topic) }
    let(:topic_ids) { [ topic.id, other_topic.id ] }

    context 'when topic ids are empty' do
      let(:topic_ids) { [] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end

    it 'returns the latest post per topic id' do
      create(:post, topic: topic, created_at: 2.days.ago)
      latest_topic_post = create(:post, topic: topic, created_at: 1.hour.ago)
      latest_other_topic_post = create(:post, topic: other_topic, created_at: 3.hours.ago)

      expect(result).to eq(
        topic.id => latest_topic_post,
        other_topic.id => latest_other_topic_post
      )
    end

    it 'picks the higher id when posts have the same created_at' do
      created_at = 1.hour.ago
      create(:post, topic: topic, created_at: created_at)
      higher_id_post = create(:post, topic: topic, created_at: created_at)

      expect(result).to eq(topic.id => higher_id_post)
    end

    it 'ignores posts from other topics' do
      other_topic_post = create(:post, topic: other_topic, created_at: 1.hour.ago)

      expect(result).to eq(other_topic.id => other_topic_post)
    end
  end
end
