RSpec.describe Auth::CreateRegistrationService do
  subject(:call_service) { described_class.new(user_params: user_params).call }

  let(:password) { 'password123' }
  let(:user_params) { attributes_for(:user, password: password, password_confirmation: password) }
  let(:touch_last_seen_service) { instance_double(UserActivity::TouchLastSeenService, call: true) }

  before do
    allow(UserActivity::TouchLastSeenService).to receive(:new).and_return(touch_last_seen_service)
  end

  it 'creates a user from the provided params' do
    expect { call_service }.to change(User, :count).by(1)

    expect(User.last).to have_attributes(email: user_params[:email], username: user_params[:username])
  end

  it 'calls the touch last seen service with the created user' do
    user = call_service

    expect(UserActivity::TouchLastSeenService).to have_received(:new).with(user: user)
    expect(touch_last_seen_service).to have_received(:call)
  end

  it 'returns the created user' do
    expect(call_service).to eq(User.last)
  end

  context 'with invalid params' do
    let(:user_params) do
      {
        email: '',
        username: '',
        password: '123',
        password_confirmation: '456'
      }
    end

    it 'propagates validation failures' do
      expect { call_service }.to raise_error(ActiveRecord::RecordInvalid)
    end
  end
end
