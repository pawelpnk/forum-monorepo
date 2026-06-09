RSpec.describe Admin::UserRestrictions::RevokeService do
  describe '#call' do
    subject(:call_service) { service.call }

    let(:moderator) { create(:user, :admin) }
    let(:restriction) { create(:user_restriction) }
    let(:service) do
      described_class.new(
        moderator: moderator,
        restriction_id: restriction.id
      )
    end

    context 'when restriction is active' do
      it 'sets revoked fields' do
        call_service

        restriction.reload

        expect(restriction.revoked_at).to be_present
        expect(restriction.revoked_by).to eq(moderator)
      end

      it 'returns the restriction' do
        expect(call_service).to eq(restriction)
      end

      it 'clears login guard cache' do
        allow(UserRestrictions::LoginGuardCache).to receive(:clear)

        call_service

        expect(UserRestrictions::LoginGuardCache)
          .to have_received(:clear)
          .with(restriction.user_id)
      end
    end

    context 'when restriction is already revoked' do
      let(:restriction) { create(:user_restriction, :revoked) }

      it 'does not change revoked fields' do
        revoked_at = restriction.revoked_at
        revoked_by = restriction.revoked_by

        call_service

        expect(restriction.reload.revoked_at.to_i).to eq(revoked_at.to_i)
        expect(restriction.revoked_by).to eq(revoked_by)
      end

      it 'does not clear login guard cache' do
        allow(UserRestrictions::LoginGuardCache).to receive(:clear)

        call_service

        expect(UserRestrictions::LoginGuardCache)
          .not_to have_received(:clear)
      end
    end
  end
end
