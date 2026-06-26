RSpec.describe FilePackages::ArchivePasswordResolver do
  subject(:call_service) { described_class.new(encrypted_password: encrypted_password).call }

  let(:encrypted_password) { 'encrypted-password' }

  it 'returns the decrypted password when present' do
    allow(FilePackages::PasswordPayloadEncryptor).to receive(:decrypt).and_return('custom-password')

    expect(call_service).to eq('custom-password')
    expect(FilePackages::PasswordPayloadEncryptor).to have_received(:decrypt).with(encrypted_password)
  end

  context 'when decrypted password is blank' do
    before do
      allow(FilePackages::PasswordPayloadEncryptor).to receive(:decrypt).and_return('')
      allow(SecureRandom).to receive(:urlsafe_base64).and_return('generated-password')
    end

    it 'generates a fallback password' do
      expect(call_service).to eq('generated-password')
      expect(SecureRandom).to have_received(:urlsafe_base64).with(24)
    end
  end

  context 'when encrypted password is nil' do
    let(:encrypted_password) { nil }

    before do
      allow(SecureRandom).to receive(:urlsafe_base64).and_return('generated-password')
    end

    it 'generates a fallback password' do
      expect(call_service).to eq('generated-password')
      expect(SecureRandom).to have_received(:urlsafe_base64).with(24)
    end
  end

  context 'when encrypted password is blank' do
    let(:encrypted_password) { '' }

    before do
      allow(SecureRandom).to receive(:urlsafe_base64).and_return('generated-password')
    end

    it 'generates a fallback password' do
      expect(call_service).to eq('generated-password')
      expect(SecureRandom).to have_received(:urlsafe_base64).with(24)
    end
  end
end
