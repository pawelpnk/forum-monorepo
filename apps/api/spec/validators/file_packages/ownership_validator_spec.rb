RSpec.describe FilePackages::OwnershipValidator do
  subject(:call_service) do
    described_class.new(
      file_package: file_package,
      user: user
    ).call
  end

  let(:user) { create(:user) }
  let(:file_package) { create(:file_package, user: user) }

  it 'passes when the user owns the file package' do
    expect(call_service).to be_nil
  end

  context 'when the user does not own the file package' do
    let(:file_package) { create(:file_package) }

    it 'raises forbidden' do
      expect { call_service }.to raise_error(ForbiddenError, 'You can only manage your own packages')
    end
  end
end
