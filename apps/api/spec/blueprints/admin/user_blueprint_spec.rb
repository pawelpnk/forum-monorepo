RSpec.describe Admin::UserBlueprint do
  describe '.render_as_hash' do
    subject(:result) do
      described_class.render_as_hash(
        user,
        view: view
      ).deep_symbolize_keys
    end

    let(:view) { :default }
    let(:created_at) { Time.zone.parse('2026-06-08 12:00:00') }
    let(:active_restriction) { instance_double(UserRestriction, created_at: 2.hours.ago) }
    let(:inactive_restriction) { instance_double(UserRestriction, created_at: 1.hour.ago) }
    let(:active_restrictions) { [ active_restriction ] }
    let(:user_restrictions_newest_first) { [ inactive_restriction, active_restriction ] }
    let(:avatar_url) { '/avatar.jpg' }

    let(:active_restrictions_payload) do
      [
        {
          id: 1,
          kind: 'login_ban'
        }
      ]
    end

    let(:all_restrictions_payload) do
      [
        {
          id: 2,
          kind: 'posting_ban'
        },
        {
          id: 1,
          kind: 'login_ban'
        }
      ]
    end

    let(:user) do
      instance_double(
        User,
        id: 10,
        email: 'admin@example.com',
        username: 'admin_user',
        role: 'admin',
        created_at: created_at,
        online?: true,
        active_user_restrictions: active_restrictions,
        user_restrictions_newest_first: user_restrictions_newest_first
      )
    end

    let(:expected_default_keys) do
      %i[
        id email username role created_at avatar_url online
        active_restrictions
      ]
    end

    before do
      allow(Media::AvatarUrlBuilder)
        .to receive(:new)
        .with(user: user)
        .and_return(instance_double(Media::AvatarUrlBuilder, call: avatar_url))

      allow(UserRestrictionBlueprint)
        .to receive(:render_as_hash)
        .with(active_restrictions)
        .and_return(active_restrictions_payload)

      allow(UserRestrictionBlueprint)
        .to receive(:render_as_hash)
        .with(user_restrictions_newest_first)
        .and_return(all_restrictions_payload)
    end

    it 'keeps the default user payload shape unchanged' do
      expect(result.keys).to match_array(expected_default_keys)
    end

    it 'renders base fields' do
      expect(result).to include(
        id: 10,
        email: 'admin@example.com',
        username: 'admin_user',
        role: 'admin',
        created_at: created_at
      )
    end

    it 'renders avatar url' do
      expect(result[:avatar_url]).to eq('/avatar.jpg')
    end

    it 'renders online status' do
      expect(result[:online]).to be(true)
    end

    it 'renders only active restrictions in default view' do
      expect(result[:active_restrictions]).to eq(active_restrictions_payload)
    end

    context 'with detail view' do
      let(:view) { :detail }

      it 'includes restrictions' do
        expect(result[:restrictions]).to eq(all_restrictions_payload)
      end
    end
  end
end
