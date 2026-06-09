RSpec.describe UserRestrictionBlueprint do
  describe '.render_as_hash' do
    subject(:result) { described_class.render_as_hash(restriction).deep_symbolize_keys }

    let(:moderator) do
      instance_double(
        User,
        id: 10,
        username: 'moderator',
        role: 'admin'
      )
    end

    let(:revoked_by) do
      instance_double(
        User,
        id: 20,
        username: 'revoker',
        role: 'admin'
      )
    end

    let(:starts_at) { Time.zone.parse('2026-06-08 12:00:00') }
    let(:expires_at) { Time.zone.parse('2026-06-09 12:00:00') }
    let(:revoked_at) { Time.zone.parse('2026-06-08 18:00:00') }
    let(:created_at) { Time.zone.parse('2026-06-08 11:00:00') }
    let(:metadata) { { forum: true, lounge: false } }
    let(:blocked_areas) { [ 'forum' ] }

    let(:restriction) do
      instance_double(
        UserRestriction,
        id: 1,
        kind: 'posting_ban',
        reason: 'Spam',
        starts_at: starts_at,
        expires_at: expires_at,
        revoked_at: revoked_at,
        metadata: metadata,
        created_at: created_at,
        permanent?: false,
        active?: true,
        blocked_areas: blocked_areas,
        moderator: moderator,
        revoked_by: revoked_by
      )
    end

    let(:expected_keys) do
      %i[
        id kind reason starts_at expires_at revoked_at metadata created_at
        permanent active blocked_areas moderator revoked_by
      ]
    end

    it 'keeps the user restriction payload shape unchanged' do
      expect(result.keys).to match_array(expected_keys)
    end

    it 'renders restriction attributes' do # rubocop:disable RSpec/ExampleLength
      expect(result).to include(
        id: 1,
        kind: 'posting_ban',
        reason: 'Spam',
        starts_at: starts_at,
        expires_at: expires_at,
        revoked_at: revoked_at,
        metadata: metadata,
        created_at: created_at,
        permanent: false,
        active: true,
        blocked_areas: [ 'forum' ]
      )
    end

    it 'renders moderator payload' do
      expect(result[:moderator]).to eq(
        {
          id: 10,
          username: 'moderator',
          role: 'admin'
        }
      )
    end

    it 'renders revoked by payload' do
      expect(result[:revoked_by]).to eq(
        {
          id: 20,
          username: 'revoker',
          role: 'admin'
        }
      )
    end

    context 'when restriction has not been revoked' do
      let(:revoked_by) { nil }
      let(:revoked_at) { nil }

      it 'renders nil revoked_by' do
        expect(result[:revoked_by]).to be_nil
      end

      it 'renders nil revoked_at' do
        expect(result[:revoked_at]).to be_nil
      end
    end
  end
end
