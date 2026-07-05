RSpec.describe Media::AttachImagesValidator do
  subject(:call_validator) do
    described_class.new(
      record: record,
      files: files
    ).call
  end

  let(:record) { create(:post) }
  let(:files) { Array.new(file_count) { instance_double(Rack::Test::UploadedFile) } }
  let(:file_count) { 5 }

  it 'allows 5 images for posts' do
    expect { call_validator }.not_to raise_error
  end

  context 'with 6 post images' do
    let(:file_count) { 6 }

    it 'raises validation error' do
      expect_image_limit_error(5)
    end
  end

  context 'with lounge post images' do
    let(:record) { create(:lounge_post) }
    let(:file_count) { 5 }

    it 'allows 5 images' do
      expect { call_validator }.not_to raise_error
    end
  end

  context 'with lounge reply images' do
    let(:record) { create(:lounge_reply) }
    let(:file_count) { 5 }

    it 'allows 5 images' do
      expect { call_validator }.not_to raise_error
    end
  end

  context 'with message images' do
    let(:record) { create(:message) }
    let(:file_count) { 3 }

    it 'allows 3 images' do
      expect { call_validator }.not_to raise_error
    end

    context 'with 4 images' do
      let(:file_count) { 4 }

      it 'raises validation error' do
        expect_image_limit_error(3)
      end
    end
  end

  def expect_image_limit_error(limit)
    expect { call_validator }.to raise_error(ValidationError) { |error|
      expect(error.message).to eq('Validation failed')
      expect(error.details).to eq(images: [ "can include at most #{limit} images" ])
    }
  end
end
