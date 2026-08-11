RSpec.describe LegalContacts::ResponseService do
  describe '#call' do
    subject(:call_service) { described_class.new.call }

    let(:legal_contact_name) { 'Demo Administrator' }
    let(:legal_contact_email) { 'legal@example.com' }

    around do |example|
      with_env(
        'LEGAL_CONTACT_NAME' => legal_contact_name,
        'LEGAL_CONTACT_EMAIL' => legal_contact_email
      ) do
        example.run
      end
    end

    it 'returns the final legal contact response hash' do
      expect(call_service).to eq(
        administrator_name: 'Demo Administrator',
        contact_email: 'legal@example.com'
      )
    end

    it 'reads LEGAL_CONTACT_NAME from ENV' do
      with_env('LEGAL_CONTACT_NAME' => 'Forum Administrator') do
        expect(call_service[:administrator_name]).to eq('Forum Administrator')
      end
    end

    it 'reads LEGAL_CONTACT_EMAIL from ENV' do
      with_env('LEGAL_CONTACT_EMAIL' => 'contact@example.com') do
        expect(call_service[:contact_email]).to eq('contact@example.com')
      end
    end

    context 'when non-production values are missing' do
      let(:legal_contact_name) { nil }
      let(:legal_contact_email) { nil }

      it 'uses neutral fallback values' do
        expect(call_service).to eq(
          administrator_name: 'Demo Administrator',
          contact_email: 'legal@example.com'
        )
      end
    end

    context 'when production name is missing' do
      let(:legal_contact_name) { nil }

      before do
        allow(Rails.env).to receive(:production?).and_return(true)
      end

      it 'fails clearly' do
        expect { call_service }.to raise_error(
          KeyError,
          'Missing required environment variables: LEGAL_CONTACT_NAME'
        )
      end
    end

    context 'when production email is missing' do
      let(:legal_contact_email) { '   ' }

      before do
        allow(Rails.env).to receive(:production?).and_return(true)
      end

      it 'fails clearly' do
        expect { call_service }.to raise_error(
          KeyError,
          'Missing required environment variables: LEGAL_CONTACT_EMAIL'
        )
      end
    end
  end

  def with_env(values)
    previous_values = values.to_h { |key, _value| [ key, ENV.fetch(key, nil) ] }
    values.each do |key, value|
      value.nil? ? ENV.delete(key) : ENV[key] = value
    end
    yield
  ensure
    previous_values.each do |key, value|
      value.nil? ? ENV.delete(key) : ENV[key] = value
    end
  end
end
