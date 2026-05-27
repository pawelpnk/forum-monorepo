RSpec.describe 'User activity tracking', type: :request do
  describe 'authenticated activity' do
    subject(:perform_request) { get '/me', headers: headers }

    let(:user) { create(:user, last_seen_at: last_seen_at) }
    let(:headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }

    context 'when last_seen_at is nil' do
      let(:last_seen_at) { nil }

      it 'updates last_seen_at' do
        expect { perform_request }.to change { user.reload.last_seen_at }.from(nil)
      end
    end

    context 'when last_seen_at is recent' do
      let(:last_seen_at) { 2.minutes.ago }

      it 'does not update last_seen_at' do
        previous_last_seen_at = user.last_seen_at

        perform_request

        expect(user.reload.last_seen_at.to_i).to eq(previous_last_seen_at.to_i)
      end
    end

    context 'when last_seen_at is stale' do
      let(:last_seen_at) { 6.minutes.ago }

      it 'updates last_seen_at' do
        previous_last_seen_at = user.last_seen_at

        perform_request

        expect(user.reload.last_seen_at).to be > previous_last_seen_at
      end
    end
  end

  describe 'guest activity' do
    subject(:perform_request) { get '/status' }

    let(:user) { create(:user, last_seen_at: nil) }

    it 'does not update last_seen_at' do
      user

      expect { perform_request }.not_to(change { user.reload.last_seen_at })
    end
  end
end
