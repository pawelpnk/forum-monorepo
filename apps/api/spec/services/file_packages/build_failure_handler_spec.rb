RSpec.describe FilePackages::BuildFailureHandler do
  subject(:call_service) do
    described_class.new(
      file_package: file_package,
      error: error
    ).call
  end

  let(:file_package) { create(:file_package, status: FilePackage::PROCESSING_STATUS) }
  let(:error) { StandardError.new('archive exploded') }

  it 'updates the package status and failure message from the error message' do
    call_service

    expect(file_package.reload).to be_failed
    expect(file_package.failure_message).to eq('archive exploded')
  end

  context 'when the error has details' do
    let(:error) do
      ValidationError.new(
        'File package is invalid',
        details: {
          files: [ 'must include at least one file' ],
          name: [ "can't be blank" ]
        }
      )
    end

    it 'sets failure_message from joined details' do
      call_service

      expect(file_package.reload.failure_message).to eq(
        "must include at least one file, can't be blank"
      )
    end
  end

  context 'when the failure message is longer than 500 characters' do
    let(:error) { StandardError.new('a' * 600) }

    it 'truncates failure_message to 500 characters' do
      call_service

      expect(file_package.reload.failure_message.length).to eq(500)
    end
  end

  context 'when file_package is nil' do
    let(:file_package) { nil }

    it 'returns nil without raising' do
      expect { call_service }.not_to raise_error
      expect(call_service).to be_nil
    end
  end

  context 'when updating failure status raises' do
    let(:file_package) { instance_double(FilePackage) }

    before do
      allow(file_package).to receive(:update!).and_raise(StandardError)
    end

    it 'swallows the update error' do
      expect { call_service }.not_to raise_error
    end
  end
end
