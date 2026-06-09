RSpec.describe UserRestrictions::LoginGuardService do
  subject(:service) { described_class.new(user: user) }

  let(:user) { create(:user) }

  it 'allows a user without a login ban' do
    expect { service.call }.not_to raise_error
  end

  it 'allows a user with only a posting ban' do
    create(:user_restriction, :posting_ban, user: user)

    expect { service.call }.not_to raise_error
  end

  it 'queries active login bans only' do
    create(:user_restriction, :posting_ban, user: user)
    allow(UserRestrictions::ActiveQuery).to receive(:new).and_call_original
    expected_args = { user: user, kind: UserRestriction::LOGIN_BAN }

    service.call

    expect(UserRestrictions::ActiveQuery).to have_received(:new).with(expected_args)
    expect(UserRestrictions::ActiveQuery).not_to have_received(:new).with(user: user)
  end

  it 'blocks active login bans' do
    create(:user_restriction, :login_ban, user: user, reason: 'Severe abuse')

    expect { service.call }.to raise_error(ForbiddenError) do |error|
      expect(error.code).to eq('account_banned')
      expect(error.details).to include(kind: UserRestriction::LOGIN_BAN, reason: 'Severe abuse')
    end
  end

  it 'ignores expired login bans' do
    create(:user_restriction, :login_ban, :expired, user: user)

    expect { service.call }.not_to raise_error
  end

  it 'blocks permanent login bans' do
    create(:user_restriction, :login_ban, :permanent, user: user)

    expect { service.call }.to raise_error(ForbiddenError) do |error|
      expect(error.details).to include(permanent: true)
    end
  end

  it 'returns without querying when user is nil' do
    service = described_class.new(user: nil)

    expect { service.call }.not_to raise_error
  end
end
