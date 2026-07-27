RSpec.describe Users::RecentTopicsPayloadBuilder do
  describe '#call' do
    subject(:build_payload) { described_class.new(user: user, limit: limit).call }

    let(:user) { create(:user) }
    let(:category) { create(:category, name: 'Backend') }
    let(:topic) do
      create(
        :topic,
        user: user,
        category: category,
        title: 'Main topic',
        created_at: Time.zone.parse('2026-06-28 10:00:00')
      )
    end
    let(:limit) { 10 }
    let(:recent_topics_query) { instance_double(Users::RecentTopicsQuery, call: [ topic ]) }
    let(:expected_topic_payload) do
      {
        id: topic.id,
        title: 'Main topic',
        category_id: category.id,
        category_name: 'Backend',
        created_at: topic.created_at
      }
    end

    before do
      allow(Users::RecentTopicsQuery).to receive(:new).and_return(recent_topics_query)
    end

    it 'calls recent topics query with user and limit' do
      build_payload

      expect(Users::RecentTopicsQuery).to have_received(:new).with(user: user, limit: limit)
      expect(recent_topics_query).to have_received(:call)
    end

    it 'builds the recent topics payload shape' do
      expect(build_payload.first).to eq(expected_topic_payload)
    end
  end
end
