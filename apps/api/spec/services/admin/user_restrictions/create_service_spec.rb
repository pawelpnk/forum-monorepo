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

    describe 'expires_at precedence' do
      let(:explicit_expires_at) { Time.zone.parse('2026-07-10 12:00:00') }

      context 'with explicit expires_at and blank duration' do
        let(:attributes) do
          {
            kind: UserRestriction::LOGIN_BAN,
            duration: nil,
            expires_at: explicit_expires_at.to_s,
            reason: 'Temporary restriction'
          }
        end

        it 'uses the explicit expires_at value' do
          restriction = call_service

          expect(restriction.expires_at).to eq(explicit_expires_at)
        end
      end

      context 'with explicit expires_at and known duration' do
        let(:attributes) do
          {
            kind: UserRestriction::LOGIN_BAN,
            duration: '1_day',
            expires_at: explicit_expires_at.to_s,
            reason: 'Temporary restriction'
          }
        end

        it 'uses the explicit expires_at value' do
          restriction = call_service

          expect(restriction.expires_at).to eq(explicit_expires_at)
        end
      end

      context 'with permanent duration and explicit expires_at' do
        let(:attributes) do
          {
            kind: UserRestriction::LOGIN_BAN,
            duration: 'permanent',
            expires_at: explicit_expires_at.to_s,
            reason: 'Permanent restriction'
          }
        end

        it 'sets expires_at to nil' do
          restriction = call_service

          expect(restriction.expires_at).to be_nil
        end
      end

      context 'with blank duration and blank expires_at' do
        let(:attributes) do
          {
            kind: UserRestriction::LOGIN_BAN,
            duration: nil,
            expires_at: nil,
            reason: 'Permanent by omission'
          }
        end

        it 'sets expires_at to nil' do
          restriction = call_service

          expect(restriction.expires_at).to be_nil
        end
      end

      context 'with known duration' do
        let(:current_time) { Time.zone.parse('2026-06-30 12:00:00') }
        let(:attributes) do
          {
            kind: UserRestriction::LOGIN_BAN,
            duration: '1_day',
            reason: 'Temporary restriction'
          }
        end

        before do
          allow(Time).to receive(:current).and_return(current_time)
        end

        it 'calculates expires_at from the current time' do
          restriction = call_service

          expect(restriction.expires_at).to eq(current_time + 1.day)
        end
      end
    end

    context 'with an invalid duration' do
      let(:attributes) do
        {
          kind: UserRestriction::LOGIN_BAN,
          duration: 'forever-ish',
          reason: 'Invalid duration'
        }
      end

      it 'raises a validation error' do
        expect { call_service }.to raise_error(
          ValidationError,
          'User restriction is invalid'
        ) do |error|
          expect(error.details).to eq(duration: [ 'is invalid' ])
        end
      end

      it 'does not clear login guard cache' do
        allow(UserRestrictions::LoginGuardCache).to receive(:clear)

        expect { call_service }.to raise_error(ValidationError)

        expect(UserRestrictions::LoginGuardCache).not_to have_received(:clear)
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
