RSpec.describe UserRestrictions::PostingGuardService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        user: user,
        area: area
      ).call
    end

    let(:user) { create(:user) }
    let(:area) { UserRestriction::FORUM_AREA }
    let(:error_details) do
      {
        kind: UserRestriction::POSTING_BAN,
        blocked_areas: [ UserRestriction::FORUM_AREA ]
      }
    end

    context 'without active posting ban' do
      it 'does not raise error' do
        expect { call_service }.not_to raise_error
      end
    end

    context 'with active posting ban for selected area' do
      let(:restriction) do
        create(
          :user_restriction,
          user: user,
          kind: UserRestriction::POSTING_BAN,
          metadata: {
            UserRestriction::FORUM_AREA => true,
            UserRestriction::LOUNGE_AREA => false,
            UserRestriction::MESSAGING_AREA => false
          }
        )
      end

      before do
        restriction

        allow(UserRestrictions::ErrorDetailsBuilder)
          .to receive(:new)
          .with(restriction: restriction)
          .and_return(
            instance_double(
              UserRestrictions::ErrorDetailsBuilder,
              call: error_details
            )
          )
      end

      it 'raises posting restricted error' do
        expect { call_service }.to raise_error(ForbiddenError) do |error|
          expect(error.message).to eq('You are temporarily restricted from posting')
          expect(error.code).to eq('posting_restricted')
          expect(error.details).to eq(error_details)
        end
      end
    end

    context 'with active posting ban for different area' do
      before do
        create(
          :user_restriction,
          user: user,
          kind: UserRestriction::POSTING_BAN,
          metadata: {
            UserRestriction::FORUM_AREA => false,
            UserRestriction::LOUNGE_AREA => true,
            UserRestriction::MESSAGING_AREA => false
          }
        )
      end

      it 'does not raise error' do
        expect { call_service }.not_to raise_error
      end
    end

    context 'with active login ban' do
      before do
        create(:user_restriction, :login_ban, user: user)
      end

      it 'does not raise error' do
        expect { call_service }.not_to raise_error
      end
    end

    context 'with expired posting ban' do
      before do
        create(
          :user_restriction,
          user: user,
          kind: UserRestriction::POSTING_BAN,
          starts_at: 2.days.ago,
          expires_at: 1.day.ago,
          metadata: {
            UserRestriction::FORUM_AREA => true
          }
        )
      end

      it 'does not raise error' do
        expect { call_service }.not_to raise_error
      end
    end
  end
end
