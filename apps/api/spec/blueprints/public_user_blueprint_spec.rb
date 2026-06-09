RSpec.describe PublicUserBlueprint do
  describe '.render_as_hash' do
    subject(:result) do
      described_class.render_as_hash(
        user,
        current_user: current_user
      ).deep_symbolize_keys
    end

    let(:current_user) { instance_double(User, id: 99) }
    let(:last_seen_at) { Time.zone.parse('2026-06-08 12:00:00') }

    let(:user) do
      instance_double(
        User,
        id: 1,
        username: 'test_user',
        role: 'member',
        online?: true,
        last_seen_at: last_seen_at,
        reaction_score: 42,
        reaction_for: 'like',
        reactable_by?: true,
        followed_by?: true,
        followable_by?: true
      )
    end

    let(:avatar_url) { '/avatar.jpg' }
    let(:followers_association) { instance_double(ActiveRecord::Relation, count: 15) }
    let(:following_association) { instance_double(ActiveRecord::Relation, count: 8) }

    let(:expected_keys) do
      %i[
        id username role avatar_url online last_seen_at
        reaction_score my_reaction can_react
        followed_by_current_user can_follow
        followers_count following_count
      ]
    end

    before do
      allow(user).to receive_messages(followers: followers_association, following: following_association)

      allow(Media::AvatarUrlBuilder)
        .to receive(:new)
        .with(user: user)
        .and_return(
          instance_double(
            Media::AvatarUrlBuilder,
            call: avatar_url
          )
        )
    end

    it 'keeps the public user payload shape unchanged' do
      expect(result.keys).to match_array(expected_keys)
    end

    it 'renders user attributes' do
      expect(result).to include(
        id: 1,
        username: 'test_user',
        role: 'member',
        online: true,
        last_seen_at: last_seen_at
      )
    end

    it 'renders avatar url' do
      expect(result[:avatar_url]).to eq('/avatar.jpg')
    end

    it 'renders reaction fields' do
      expect(result).to include(
        reaction_score: 42,
        my_reaction: 'like',
        can_react: true
      )
    end

    it 'renders follow fields' do
      expect(result).to include(
        followed_by_current_user: true,
        can_follow: true
      )
    end

    it 'renders follower statistics' do
      expect(result).to include(
        followers_count: 15,
        following_count: 8
      )
    end
  end
end
