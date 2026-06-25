RSpec.describe FilePackages::ToggleVisibilityService do
  subject(:call_service) do
    described_class.new(
      user: user,
      id: id,
      public_access: public_access
    ).call
  end

  let(:user) { create(:user) }
  let(:file_package) { create(:file_package, user: user, public_access: true) }
  let(:id) { file_package.id }
  let(:public_access) { 'false' }

  it 'finds, validates ownership, updates visibility, and returns the file package' do
    expect(call_service).to eq(file_package)
    expect(file_package.reload.public_access).to be(false)
  end

  it 'validates ownership using the ownership validator' do
    validator = instance_double(FilePackages::OwnershipValidator, call: nil)

    allow(FilePackages::OwnershipValidator).to receive(:new).and_return(validator)

    call_service

    expect(FilePackages::OwnershipValidator).to have_received(:new).with(
      file_package: file_package,
      user: user
    )
  end

  context 'when the user does not own the file package' do
    let(:file_package) { create(:file_package, public_access: true) }

    it 'raises forbidden without updating visibility' do
      expect { call_service }.to raise_error(ForbiddenError, 'You can only manage your own packages')
      expect(file_package.reload.public_access).to be(true)
    end
  end

  context 'when the id does not match a file package' do
    let(:id) { 0 }

    it 'raises not found' do
      expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
    end
  end

  context 'with invalid public_access' do
    let(:public_access) { 'maybe' }

    it 'raises a validation error' do
      expect { call_service }.to raise_error(ValidationError) { |error|
        expect(error.details).to eq(public_access: [ 'must be true or false' ])
      }
    end
  end
end
