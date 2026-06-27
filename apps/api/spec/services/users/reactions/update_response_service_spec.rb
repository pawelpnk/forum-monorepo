RSpec.describe Users::Reactions::UpdateResponseService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        current_user: current_user,
        username: profile_user.username,
        kind: kind
      ).call
    end

    let(:current_user) { create(:user) }
    let(:profile_user) { create(:user, username: 'alice') }
    let(:kind) { 'like' }
    let(:response_payload) { { user: { id: profile_user.id, username: 'alice' } } }
    let(:toggle_service) { instance_double(Reactions::ToggleService, call: true) }
    let(:public_profile_builder) { instance_double(Users::PublicProfileBuilder, call: response_payload) }

    before do
      allow(User).to receive(:find_by!).with(username: profile_user.username).and_return(profile_user)
      allow(Reactions::ToggleService).to receive(:new).and_return(toggle_service)
      allow(Users::PublicProfileBuilder).to receive(:new).and_return(public_profile_builder)
    end

    it 'finds profile user by username' do
      call_service

      expect(User).to have_received(:find_by!).with(username: profile_user.username)
    end

    context 'when username does not exist' do
      before do
        allow(User).to receive(:find_by!).with(username: profile_user.username).and_raise(ActiveRecord::RecordNotFound)
      end

      it 'raises record not found' do
        expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end

    context 'when profile user cannot be reacted to by current user' do
      let(:current_user) { profile_user }

      it 'raises a forbidden error' do
        expect { call_service }.to raise_error(ForbiddenError, 'You cannot react to yourself')
      end
    end

    it 'calls the reaction toggle service' do
      call_service

      expect(Reactions::ToggleService).to have_received(:new).with(
        user: current_user,
        reactable: profile_user,
        kind: kind
      )
      expect(toggle_service).to have_received(:call)
    end

    it 'calls the public profile builder with profile user and current user' do
      call_service

      expect(Users::PublicProfileBuilder).to have_received(:new).with(
        user: profile_user,
        current_user: current_user
      )
      expect(public_profile_builder).to have_received(:call)
    end

    it 'returns public profile builder payload' do
      expect(call_service).to eq(response_payload)
    end

    it 'does not reload profile user' do
      allow(profile_user).to receive(:reload).and_call_original

      call_service

      expect(profile_user).not_to have_received(:reload)
    end
  end
end
