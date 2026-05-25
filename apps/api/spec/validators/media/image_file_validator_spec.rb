RSpec.describe Media::ImageFileValidator do
  subject(:result) do
    described_class.new(
      file: file,
      max_size: max_size,
      attribute: attribute
    ).call
  end

  let(:file) { fixture_file_upload(Rails.root.join('spec/fixtures/files/post-image.jpg'), 'image/jpeg') }
  let(:max_size) { 1.megabyte }
  let(:attribute) { :avatar }

  context 'with a valid JPG' do
    it 'returns the file' do
      expect(result).to eq(file)
    end
  end

  context 'with a valid PNG' do
    let(:file) { fixture_file_upload(Rails.root.join('spec/fixtures/files/post-image.png'), 'image/png') }

    it 'returns the file' do
      expect(result).to eq(file)
    end
  end

  context 'without a file' do
    let(:file) { nil }

    it 'raises a validation error' do
      expect { result }.to raise_error(ValidationError) do |error|
        expect(error.details).to eq(avatar: [ 'must be attached' ])
      end
    end
  end

  context 'when file is too large' do
    let(:max_size) { 1.byte }

    it 'raises a validation error' do
      expect { result }.to raise_error(ValidationError) do |error|
        expect(error.details).to eq(avatar: [ 'must be smaller than 0MB' ])
      end
    end
  end

  context 'with an unsupported content type' do
    let(:file) { uploaded_text_file(filename: 'image.gif', content_type: 'image/gif') }

    it 'raises a validation error' do
      expect { result }.to raise_error(ValidationError) do |error|
        expect(error.details).to eq(avatar: [ 'must be a JPG or PNG image' ])
      end
    end
  end

  context 'with a custom attribute key' do
    let(:attribute) { :images }
    let(:file) { nil }

    it 'uses the provided attribute in error details' do
      expect { result }.to raise_error(ValidationError) do |error|
        expect(error.details).to eq(images: [ 'must be attached' ])
      end
    end
  end

  def uploaded_text_file(filename:, content_type:)
    tempfile = Tempfile.new([ File.basename(filename, '.*'), File.extname(filename) ])
    tempfile.write('not an image')
    tempfile.rewind

    Rack::Test::UploadedFile.new(tempfile.path, content_type, original_filename: filename)
  end
end
