RSpec.describe TopicBlueprint do
  describe '.render_as_hash' do
    subject(:result) do
      described_class.render_as_hash(
        topic,
        current_user: current_user,
        bookmarked_topic_ids_by_current_user: bookmarked_topic_ids_by_current_user,
        subscribed_topic_ids_by_current_user: subscribed_topic_ids_by_current_user
      ).deep_symbolize_keys
    end

    let(:current_user) { instance_double(User, id: 10, admin?: false) }
    let(:bookmarked_topic_ids_by_current_user) { nil }
    let(:subscribed_topic_ids_by_current_user) { nil }

    let(:topic) do
      instance_double(
        Topic,
        id: 1,
        title: 'Topic title',
        category_id: 2,
        bookmarked_by?: false,
        bookmarkable_by?: true,
        subscribed_by?: false,
        subscribable_by?: true
      )
    end

    let(:expected_keys) do
      %i[
        id title category_id can_delete bookmarked can_bookmark
        subscribed can_subscribe
      ]
    end

    it 'keeps the topic payload shape unchanged' do
      expect(result.keys).to match_array(expected_keys)
    end

    it 'renders base fields' do
      expect(result).to include(
        id: 1,
        title: 'Topic title',
        category_id: 2
      )
    end

    it 'renders permission flags' do
      expect(result).to include(
        can_delete: false,
        can_bookmark: true,
        can_subscribe: true
      )
    end

    it 'renders fallback bookmark and subscription state' do
      expect(result).to include(
        bookmarked: false,
        subscribed: false
      )
    end

    context 'when current user is an admin' do
      let(:current_user) { instance_double(User, id: 10, admin?: true) }

      it 'allows delete' do
        expect(result[:can_delete]).to be(true)
      end
    end

    context 'with precomputed bookmark state' do
      let(:bookmarked_topic_ids_by_current_user) { Set[1] }

      it 'uses precomputed bookmark state' do
        expect(result[:bookmarked]).to be(true)
      end
    end

    context 'with precomputed subscription state' do
      let(:subscribed_topic_ids_by_current_user) { Set[1] }

      it 'uses precomputed subscription state' do
        expect(result[:subscribed]).to be(true)
      end
    end
  end
end
