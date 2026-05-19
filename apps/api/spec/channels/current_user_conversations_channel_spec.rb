RSpec.describe CurrentUserConversationsChannel, type: :channel do
  let(:user) { create(:user) }

  it 'allows authenticated users to subscribe to their conversation updates' do
    stub_connection current_user: user

    subscribe

    expect(subscription).to be_confirmed
    expect(subscription).to have_stream_for(user)
  end

  it 'rejects unauthenticated subscriptions' do
    stub_connection current_user: nil

    subscribe

    expect(subscription).to be_rejected
  end
end
