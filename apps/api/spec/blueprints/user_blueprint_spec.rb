RSpec.describe UserBlueprint do
  describe '.render_as_hash' do
    subject(:result) { described_class.render_as_hash(user).deep_symbolize_keys }

    let(:user) do
      instance_double(
        User,
        id: 1,
        email: 'user@example.com',
        username: 'user_1',
        role: 'member',
        email_two_factor_enabled: true,
        online?: true
      )
    end

    let(:avatar_url) { '/avatar.jpg' }
    let(:restriction_status) do
      {
        login_ban: nil,
        posting_bans: [],
        blocked_areas: []
      }
    end

    let(:expected_keys) do
      %i[
        id email username role email_two_factor_enabled
        avatar_url online restriction_status
      ]
    end

    before do
      allow(Media::AvatarUrlBuilder)
        .to receive(:new)
        .with(user: user)
        .and_return(instance_double(Media::AvatarUrlBuilder, call: avatar_url))

      allow(UserRestrictions::StatusBuilder)
        .to receive(:new)
        .with(user: user)
        .and_return(instance_double(UserRestrictions::StatusBuilder, call: restriction_status))
    end

    it 'keeps the user payload shape unchanged' do
      expect(result.keys).to match_array(expected_keys)
    end

    it 'renders user attributes' do
      expect(result).to include(
        id: 1,
        email: 'user@example.com',
        username: 'user_1',
        role: 'member',
        email_two_factor_enabled: true
      )
    end

    it 'renders avatar url' do
      expect(result[:avatar_url]).to eq('/avatar.jpg')
    end

    it 'renders online status' do
      expect(result[:online]).to be(true)
    end

    it 'renders restriction status' do
      expect(result[:restriction_status]).to eq(restriction_status)
    end
  end
end
