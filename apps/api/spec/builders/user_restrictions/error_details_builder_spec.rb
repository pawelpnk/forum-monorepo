RSpec.describe UserRestrictions::ErrorDetailsBuilder do
  describe '#call' do
    subject(:result) { described_class.new(restriction: restriction).call }

    let(:expires_at) { Time.zone.parse('2026-06-09 12:00:00') }

    context 'with login ban' do
      let(:restriction) do
        instance_double(
          UserRestriction,
          kind: UserRestriction::LOGIN_BAN,
          reason: 'Severe abuse',
          expires_at: expires_at,
          permanent?: false
        )
      end

      it 'builds login ban error details' do
        expect(result).to eq(
          kind: UserRestriction::LOGIN_BAN,
          reason: 'Severe abuse',
          expires_at: expires_at,
          permanent: false
        )
      end
    end

    context 'with posting ban' do
      let(:restriction) do
        instance_double(
          UserRestriction,
          kind: UserRestriction::POSTING_BAN,
          reason: 'Spam',
          expires_at: expires_at,
          permanent?: true,
          blocked_areas: [
            UserRestriction::FORUM_AREA,
            UserRestriction::LOUNGE_AREA
          ]
        )
      end

      it 'builds posting ban error details with blocked areas' do # rubocop:disable RSpec/ExampleLength
        expect(result).to eq(
          kind: UserRestriction::POSTING_BAN,
          reason: 'Spam',
          expires_at: expires_at,
          permanent: true,
          blocked_areas: [
            UserRestriction::FORUM_AREA,
            UserRestriction::LOUNGE_AREA
          ]
        )
      end
    end
  end
end
