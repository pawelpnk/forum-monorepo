RSpec.describe Auth::CreateRegistrationService do
  include ActiveSupport::Testing::TimeHelpers

  subject(:call_service) { described_class.new(user_params: user_params).call }

  let(:password) { 'password123' }
  let(:user_params) do
    attributes_for(:user, password: password, password_confirmation: password)
      .merge(terms_accepted: true)
  end
  let(:touch_last_seen_service) { instance_double(UserActivity::TouchLastSeenService, call: true) }

  before do
    allow(UserActivity::TouchLastSeenService).to receive(:new).and_return(touch_last_seen_service)
  end

  it 'calls the registration validator with the original params' do
    validator = instance_double(Auth::CreateRegistrationValidator, call: true)

    allow(Auth::CreateRegistrationValidator).to receive(:new).and_return(validator)

    call_service

    expect(Auth::CreateRegistrationValidator).to have_received(:new).with(user_params: user_params)
    expect(validator).to have_received(:call)
  end

  it 'creates a user from the provided params' do
    expect { call_service }.to change(User, :count).by(1)

    expect(User.last).to have_attributes(email: user_params[:email], username: user_params[:username])
  end

  it 'does not persist terms accepted as a user attribute' do
    expect(call_service.has_attribute?(:terms_accepted)).to be(false)
  end

  it 'stores the Terms acceptance timestamp' do
    current_time = Time.zone.local(2026, 8, 10, 12, 0, 0)

    travel_to(current_time) do
      expect(call_service.terms_accepted_at).to eq(current_time)
    end
  end

  it 'calls the touch last seen service with the created user' do
    user = call_service

    expect(UserActivity::TouchLastSeenService).to have_received(:new).with(user: user)
    expect(touch_last_seen_service).to have_received(:call)
  end

  it 'returns the created user' do
    expect(call_service).to eq(User.last)
  end

  context 'with user validation failures' do
    let(:user_params) do
      attributes_for(
        :user,
        username: '',
        password: password,
        password_confirmation: password
      ).merge(terms_accepted: true)
    end

    it 'propagates validation failures' do
      expect { call_service }.to raise_error(ActiveRecord::RecordInvalid)
    end
  end

  context 'when registration validation fails' do
    let(:validation_error) do
      ValidationError.new(
        'Registration is invalid',
        details: { email: [ 'must use the example.com domain' ] }
      )
    end

    before do
      validator = instance_double(Auth::CreateRegistrationValidator, call: true)

      allow(Auth::CreateRegistrationValidator).to receive(:new).and_return(validator)
      allow(validator).to receive(:call).and_raise(validation_error)
    end

    it 'propagates the validator error without creating a user' do
      user_count = User.count

      expect { call_service }.to raise_error(validation_error)
      expect(User.count).to eq(user_count)
    end
  end
end
