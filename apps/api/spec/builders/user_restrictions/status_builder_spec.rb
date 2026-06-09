RSpec.describe UserRestrictions::StatusBuilder do
  describe '#call' do
    subject(:result) { described_class.new(user: user).call }

    let(:user) { create(:user) }
    let(:login_ban_payload) { { id: 1, kind: UserRestriction::LOGIN_BAN } }
    let(:posting_ban_payload) { { id: 2, kind: UserRestriction::POSTING_BAN } }

    before do
      allow(UserRestrictionBlueprint)
        .to receive(:render_as_hash)
        .with(login_ban)
        .and_return(login_ban_payload)

      allow(UserRestrictionBlueprint)
        .to receive(:render_as_hash)
        .with(posting_ban)
        .and_return(posting_ban_payload)
    end

    context 'without active restrictions' do
      let(:login_ban) { nil }
      let(:posting_ban) { nil }

      it 'returns empty restriction status' do
        expect(result).to eq(
          login_ban: nil,
          posting_bans: [],
          blocked_areas: []
        )
      end
    end

    context 'with active restrictions' do
      let(:moderator) { create(:user) }
      let(:login_ban) do
        create(
          :user_restriction,
          :login_ban,
          user: user,
          moderator: moderator
        )
      end
      let(:posting_ban) do
        create(
          :user_restriction,
          user: user,
          moderator: moderator,
          metadata: {
            UserRestriction::FORUM_AREA => true,
            UserRestriction::LOUNGE_AREA => true,
            UserRestriction::MESSAGING_AREA => false
          }
        )
      end

      before do
        login_ban
        posting_ban
      end

      it 'serializes active login ban' do
        expect(result[:login_ban]).to eq(login_ban_payload)
      end

      it 'serializes active posting bans' do
        expect(result[:posting_bans]).to contain_exactly(posting_ban_payload)
      end

      it 'returns unique blocked areas' do
        expect(result[:blocked_areas]).to contain_exactly(
          UserRestriction::FORUM_AREA,
          UserRestriction::LOUNGE_AREA
        )
      end
    end

    context 'with expired restrictions' do
      let(:login_ban) do
        create(
          :user_restriction,
          :login_ban,
          user: user,
          starts_at: 2.days.ago,
          expires_at: 1.day.ago
        )
      end
      let(:posting_ban) { nil }

      before do
        login_ban
      end

      it 'ignores expired restrictions' do
        expect(result).to eq(
          login_ban: nil,
          posting_bans: [],
          blocked_areas: []
        )
      end
    end
  end
end
