RSpec.describe Auth::CreateRegistrationValidator do
  subject(:call_validator) { described_class.new(user_params: user_params).call }

  let(:user_params) do
    {
      email: email,
      terms_accepted: terms_accepted
    }
  end
  let(:email) { 'tester@example.com' }
  let(:terms_accepted) { true }

  it 'does not raise for a valid example.com registration' do
    expect { call_validator }.not_to raise_error
  end

  context 'with string-keyed params' do
    let(:user_params) do
      {
        'email' => 'tester@example.com',
        'terms_accepted' => 'true'
      }
    end

    it 'normalizes params internally' do
      expect { call_validator }.not_to raise_error
    end
  end

  context 'with a mixed-case example.com email domain' do
    let(:email) { 'Tester@Example.COM' }

    it 'does not raise' do
      expect { call_validator }.not_to raise_error
    end
  end

  context 'with a dotted local part' do
    let(:email) { 'jan.kowalski@example.com' }

    it 'does not raise' do
      expect { call_validator }.not_to raise_error
    end
  end

  context 'with a non-example.com email domain' do
    let(:email) { 'tester@gmail.com' }

    it 'raises validation error' do
      expect_validation_details(email: [ 'must use the example.com domain' ])
    end
  end

  context 'with an example.com subdomain' do
    let(:email) { 'tester@sub.example.com' }

    it 'raises validation error' do
      expect_validation_details(email: [ 'must use the example.com domain' ])
    end
  end

  context 'with a malformed email' do
    let(:email) { 'tester.example.com' }

    it 'raises validation error' do
      expect_validation_details(email: [ 'must use the example.com domain' ])
    end
  end

  context 'with an empty email' do
    let(:email) { '' }

    it 'raises validation error' do
      expect_validation_details(email: [ 'must use the example.com domain' ])
    end
  end

  context 'with missing terms acceptance' do
    let(:user_params) { { email: email } }

    it 'raises validation error' do
      expect_validation_details(terms_accepted: [ 'must be accepted' ])
    end
  end

  context 'with false terms acceptance' do
    let(:terms_accepted) { false }

    it 'raises validation error' do
      expect_validation_details(terms_accepted: [ 'must be accepted' ])
    end
  end

  context 'with multiple invalid registration requirements' do
    let(:email) { 'tester@gmail.com' }
    let(:terms_accepted) { false }

    it 'collects validation errors' do
      expect_validation_details(
        email: [ 'must use the example.com domain' ],
        terms_accepted: [ 'must be accepted' ]
      )
    end
  end

  def expect_validation_details(details)
    expect { call_validator }.to raise_error(ValidationError) { |error|
      expect(error.message).to eq('Registration is invalid')
      expect(error.details).to eq(details)
    }
  end
end
