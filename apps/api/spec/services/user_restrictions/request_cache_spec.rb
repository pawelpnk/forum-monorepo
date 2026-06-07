RSpec.describe UserRestrictions::RequestCache do
  let(:user) { create(:user) }
  let(:all_restrictions) { [ build_stubbed(:user_restriction, user: user) ] }
  let(:login_restrictions) { [ build_stubbed(:user_restriction, :login_ban, user: user) ] }

  before do
    Current.request_id = 'request-1'
    Current.restriction_cache = {}
  end

  it 'keeps all active restrictions separate from login-only restrictions' do
    all_result = described_class.fetch_active_restrictions(user) { all_restrictions }
    login_result = fetch_login_restrictions { login_restrictions }

    expect(all_result).to eq(all_restrictions)
    expect(login_result).to eq(login_restrictions)
  end

  it 'reuses cached entries by user and kind' do
    expect(login_fetch_count).to eq(1)
  end

  def fetch_login_restrictions(&block)
    described_class.fetch_active_restrictions(
      user,
      kind: UserRestriction::LOGIN_BAN,
      &block
    )
  end

  def login_fetch_count
    fetch_count = 0
    2.times do
      fetch_login_restrictions do
        fetch_count += 1
        []
      end
    end

    fetch_count
  end
end
