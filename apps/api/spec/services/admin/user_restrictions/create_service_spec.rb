RSpec.describe Admin::UserRestrictions::CreateService do
  describe '#call' do
    subject(:call_service) { service.call }

    let(:moderator) { create(:user, :admin) }
    let(:user) { create(:user) }
    let(:user_id) { user.id }
    let(:attributes) do
      {
        kind: UserRestriction::POSTING_BAN,
        duration: '1_day',
        reason: 'Repeated spam',
        blocked_areas: [ UserRestriction::FORUM_AREA, UserRestriction::MESSAGING_AREA ]
      }
    end
    let(:service) do
      described_class.new(
        moderator: moderator,
        user_id: user_id,
        attributes: attributes
      )
    end

    context 'with posting ban attributes' do
      it 'creates a posting restriction' do
        expect { call_service }.to change(UserRestriction.posting_bans, :count).by(1)
      end

      it 'sets moderator, reason, duration, and blocked areas' do
        restriction = call_service

        expect(restriction.moderator).to eq(moderator)
        expect(restriction.reason).to eq('Repeated spam')
        expect(restriction.expires_at).to be_present
        expect(restriction.blocked_areas).to contain_exactly('forum', 'messaging')
        expect(restriction.metadata).not_to have_key('reactions')
      end

      it 'clears login guard cache for restricted user' do
        allow(UserRestrictions::LoginGuardCache).to receive(:clear)

        call_service

        expect(UserRestrictions::LoginGuardCache).to have_received(:clear).with(user)
      end
    end

    context 'with login ban attributes' do
      let(:attributes) do
        {
          kind: UserRestriction::LOGIN_BAN,
          duration: 'permanent',
          reason: 'Compromised account'
        }
      end

      it 'creates a permanent login ban' do
        restriction = call_service

        expect(restriction.kind).to eq('login_ban')
        expect(restriction.expires_at).to be_nil
        expect(restriction).to be_permanent
      end

      it 'clears login guard cache for restricted user' do
        allow(UserRestrictions::LoginGuardCache).to receive(:clear)

        call_service

        expect(UserRestrictions::LoginGuardCache).to have_received(:clear).with(user)
      end
    end

    context 'when moderator restricts themselves' do
      let(:user_id) { moderator.id }

      it 'raises a forbidden error' do
        expect { call_service }.to raise_error(ForbiddenError, 'You cannot restrict yourself')
      end

      it 'does not clear login guard cache' do
        allow(UserRestrictions::LoginGuardCache).to receive(:clear)

        expect { call_service }.to raise_error(ForbiddenError)

        expect(UserRestrictions::LoginGuardCache).not_to have_received(:clear)
      end
    end
  end
end
