RSpec.describe Users::RecentPostsPayloadBuilder do
  describe '#call' do
    subject(:build_payload) do
      described_class.new(
        user: user,
        limit: limit,
        excerpt_length: excerpt_length
      ).call
    end

    let(:user) { create(:user) }
    let(:category) { create(:category, name: 'Backend') }
    let(:topic) { create(:topic, user: user, category: category, title: 'Main topic') }
    let(:post_record) do
      create(
        :post,
        user: user,
        topic: topic,
        body: "Post body #{'x' * 200}",
        created_at: Time.zone.parse('2026-06-28 10:00:00')
      )
    end
    let(:limit) { 10 }
    let(:excerpt_length) { 20 }
    let(:recent_posts_query) { instance_double(Users::RecentPostsQuery, call: [ post_record ]) }
    let(:expected_post_payload) do
      {
        id: post_record.id,
        topic_id: topic.id,
        topic_title: 'Main topic',
        category_id: category.id,
        category_name: 'Backend',
        created_at: post_record.created_at,
        reaction_score: 1
      }
    end

    before do
      create(:reaction, user: create(:user), reactable: post_record, kind: 'like')
      allow(Users::RecentPostsQuery).to receive(:new).and_return(recent_posts_query)
    end

    it 'calls recent posts query with user and limit' do
      build_payload

      expect(Users::RecentPostsQuery).to have_received(:new).with(user: user, limit: limit)
      expect(recent_posts_query).to have_received(:call)
    end

    it 'builds the recent posts payload shape' do
      expect(build_payload.first).to include(expected_post_payload)
    end

    it 'truncates excerpt using excerpt length' do
      expect(build_payload.first[:excerpt]).to eq(post_record.body.truncate(excerpt_length))
    end
  end
end
