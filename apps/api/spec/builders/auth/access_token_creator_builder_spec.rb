RSpec.describe Auth::AccessTokenCreatorBuilder do
  include ActiveSupport::Testing::TimeHelpers

  subject(:payload) { described_class.new(user: user).call }

  let(:user) { create(:user) }
  let(:fixed_time) { Time.zone.parse('2024-01-01 12:00:00') }
  let(:fixed_uuid) { 'test-uuid-123' }

  before do
    travel_to(fixed_time)
    allow(SecureRandom).to receive(:uuid).and_return(fixed_uuid)
  end

  after do
    travel_back
  end

  it 'returns correct token payload' do
    expect(payload).to eq(
      sub: user.id,
      exp: (fixed_time + 15.minutes).to_i,
      iat: fixed_time.to_i,
      jti: fixed_uuid
    )
  end
end
