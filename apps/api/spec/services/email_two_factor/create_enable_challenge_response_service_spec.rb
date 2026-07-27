RSpec.describe EmailTwoFactor::CreateEnableChallengeResponseService do
  subject(:call_service) { described_class.new(user: user).call }

  let(:user) { create(:user) }
  let(:challenge) { build(:email_two_factor_challenge, user: user) }
  let(:challenge_token) { 'enable-challenge-token' }
  let(:create_challenge_service) do
    instance_double(
      EmailTwoFactor::CreateChallengeService,
      call: {
        challenge: challenge,
        challenge_token: challenge_token
      }
    )
  end

  before do
    allow(EmailTwoFactor::CreateChallengeService).to receive(:new).and_return(create_challenge_service)
  end

  it 'returns the enable challenge response payload' do
    expect(call_service).to eq(
      {
        challenge_token: 'enable-challenge-token',
        expires_at: challenge.expires_at
      }
    )
  end

  it 'creates an enable challenge' do
    call_service

    expect(EmailTwoFactor::CreateChallengeService).to have_received(:new).with(
      user: user,
      kind: EmailTwoFactor::CreateChallengeService::ENABLE_KIND
    )
    expect(create_challenge_service).to have_received(:call)
  end
end
