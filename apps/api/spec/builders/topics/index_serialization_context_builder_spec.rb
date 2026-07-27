RSpec.describe Topics::IndexSerializationContextBuilder do
  describe '#call' do
    subject(:result) do
      described_class.new(
        topics: topics,
        current_user: current_user
      ).call
    end

    let(:current_user) { create(:user) }
    let(:records_user) { current_user || create(:user) }
    let(:author) { create(:user) }
    let(:category) { create(:category) }
    let(:first_topic) { create(:topic, category: category, user: author) }
    let(:second_topic) { create(:topic, category: category, user: author) }
    let(:topics) { [ first_topic, second_topic ] }

    before do
      create(:bookmark, user: records_user, bookmarkable: first_topic)
      create(:subscription, user: records_user, subscribable: second_topic)
    end

    it 'returns the context keys' do
      expect(result.keys).to contain_exactly(
        :bookmarked_topic_ids_by_current_user,
        :subscribed_topic_ids_by_current_user
      )
    end

    it 'builds bookmarked topic ids for current user' do
      expect(result[:bookmarked_topic_ids_by_current_user]).to eq(
        Set[first_topic.id]
      )
      expect(result[:bookmarked_topic_ids_by_current_user]).to be_a(Set)
    end

    it 'builds subscribed topic ids for current user' do
      expect(result[:subscribed_topic_ids_by_current_user]).to eq(
        Set[second_topic.id]
      )
      expect(result[:subscribed_topic_ids_by_current_user]).to be_a(Set)
    end

    context 'without current user' do
      let(:current_user) { nil }

      it 'returns empty bookmarked topic ids' do
        expect(result[:bookmarked_topic_ids_by_current_user]).to eq(Set.new)
      end

      it 'returns empty subscribed topic ids' do
        expect(result[:subscribed_topic_ids_by_current_user]).to eq(Set.new)
      end
    end

    context 'without topics' do
      let(:topics) { [] }

      it 'returns empty bookmarked topic ids' do
        expect(result[:bookmarked_topic_ids_by_current_user]).to eq(Set.new)
      end

      it 'returns empty subscribed topic ids' do
        expect(result[:subscribed_topic_ids_by_current_user]).to eq(Set.new)
      end
    end
  end
end
