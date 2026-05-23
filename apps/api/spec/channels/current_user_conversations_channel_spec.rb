RSpec.describe CurrentUserConversationsChannel, type: :channel do
  subject(:perform_subscribe) { subscribe }

  let(:user) { create(:user) }
  let(:current_user) { user }

  before do
    stub_connection current_user: current_user
  end

  context 'when user is authenticated' do
    it 'allows authenticated users to subscribe to their conversation updates' do
      perform_subscribe

      expect(subscription).to be_confirmed
      expect(subscription).to have_stream_for(user)
    end
  end

  context 'when user is unauthenticated' do
    let(:current_user) { nil }

    it 'rejects unauthenticated subscriptions' do
      perform_subscribe

      expect(subscription).to be_rejected
    end
  end
end
