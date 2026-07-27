RSpec.describe Users::ShowPayloadBuilder do
  describe '#call' do
    subject(:call_builder) do
      described_class.new(
        username: username,
        current_user: current_user
      ).call
    end

    let(:username) { 'alice' }
    let(:current_user) { instance_double(User) }
    let(:topics_relation) { instance_double(ActiveRecord::Relation, count: 3) }
    let(:posts_relation) { instance_double(ActiveRecord::Relation, count: 5) }
    let(:profile_user) do
      instance_double(
        User,
        topics: topics_relation,
        posts: posts_relation,
        posts_reaction_score: 12
      )
    end
    let(:recent_topics) { [ { id: 1, title: 'Recent topic' } ] }
    let(:recent_posts) { [ { id: 2, excerpt: 'Recent post' } ] }
    let(:expected_stats) do
      {
        topics_count: 3,
        posts_count: 5,
        posts_reaction_score: 12
      }
    end
    let(:expected_payload) do
      {
        user: profile_user,
        stats: expected_stats,
        recent_topics: recent_topics,
        recent_posts: recent_posts
      }
    end
    let(:recent_topics_payload_builder) { instance_double(Users::RecentTopicsPayloadBuilder, call: recent_topics) }
    let(:recent_posts_payload_builder) { instance_double(Users::RecentPostsPayloadBuilder, call: recent_posts) }

    before do
      allow(User).to receive(:find_by!).with(username: username).and_return(profile_user)
      allow(Users::RecentTopicsPayloadBuilder).to receive(:new).and_return(recent_topics_payload_builder)
      allow(Users::RecentPostsPayloadBuilder).to receive(:new).and_return(recent_posts_payload_builder)
    end

    it 'finds profile user by username' do
      call_builder

      expect(User).to have_received(:find_by!).with(username: username)
    end

    context 'when username does not exist' do
      before do
        allow(User).to receive(:find_by!).with(username: username).and_raise(ActiveRecord::RecordNotFound)
      end

      it 'raises record not found' do
        expect { call_builder }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end

    it 'builds profile stats' do
      expect(call_builder[:stats]).to eq(expected_stats)
    end

    it 'loads recent topics payload with the profile user and recent limit' do
      call_builder

      expect(Users::RecentTopicsPayloadBuilder).to have_received(:new).with(
        user: profile_user,
        limit: described_class::RECENT_LIMIT
      )
      expect(recent_topics_payload_builder).to have_received(:call)
    end

    it 'loads recent posts payload with the profile user, recent limit, and excerpt length' do
      call_builder

      expect(Users::RecentPostsPayloadBuilder).to have_received(:new).with(
        user: profile_user,
        limit: described_class::RECENT_LIMIT,
        excerpt_length: described_class::EXCERPT_LENGTH
      )
      expect(recent_posts_payload_builder).to have_received(:call)
    end

    it 'returns user, stats, recent topics, and recent posts' do
      expect(call_builder).to eq(expected_payload)
    end

    it 'does not call the public user blueprint' do
      allow(PublicUserBlueprint).to receive(:render_as_hash)

      call_builder

      expect(PublicUserBlueprint).not_to have_received(:render_as_hash)
    end
  end
end
