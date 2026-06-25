RSpec.describe FilePackages::ArchiveSourceFilesValidator do
  subject(:call_service) { described_class.new(file_package: file_package).call }

  let(:file_package) { create(:file_package) }

  context 'when source files are attached' do
    before do
      attach_source_file(file_package)
    end

    it 'passes' do
      expect(call_service).to be_nil
    end
  end

  context 'when no source files are attached' do
    it 'raises validation error with file details' do
      expect { call_service }.to raise_error(ValidationError) { |error|
        expect(error.message).to eq('File package is invalid')
        expect(error.details).to eq(files: [ 'must include at least one file' ])
      }
    end
  end

  def attach_source_file(package)
    package.source_files.attach(
      io: StringIO.new('source-content'),
      filename: 'source.txt',
      content_type: 'text/plain'
    )
  end
end
