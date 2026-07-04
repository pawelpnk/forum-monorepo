RSpec.describe Media::AvatarCropValidator do
  subject(:call_validator) do
    described_class.new(
      crop_params: crop_params,
      source_image: source_image
    ).call
  end

  let(:source_image) { instance_double(MiniMagick::Image, width: 100, height: 80) }
  let(:crop_params) { {} }

  it 'does not raise when no crop params are present' do
    expect { call_validator }.not_to raise_error
  end

  context 'when only some crop params are present' do
    let(:crop_params) { { crop_x: 0, crop_y: 0 } }

    it 'raises validation error' do
      expect_invalid_crop
    end
  end

  context 'when all crop params are present and in bounds' do
    let(:crop_params) { valid_crop_params }

    it 'does not raise' do
      expect { call_validator }.not_to raise_error
    end
  end

  context 'when crop x is negative' do
    let(:crop_params) { valid_crop_params.merge(crop_x: -1) }

    it 'raises validation error' do
      expect_invalid_crop
    end
  end

  context 'when crop y is negative' do
    let(:crop_params) { valid_crop_params.merge(crop_y: -1) }

    it 'raises validation error' do
      expect_invalid_crop
    end
  end

  context 'when crop width is not positive' do
    let(:crop_params) { valid_crop_params.merge(crop_width: 0) }

    it 'raises validation error' do
      expect_invalid_crop
    end
  end

  context 'when crop height is not positive' do
    let(:crop_params) { valid_crop_params.merge(crop_height: 0) }

    it 'raises validation error' do
      expect_invalid_crop
    end
  end

  context 'when crop exceeds source image width' do
    let(:crop_params) { valid_crop_params.merge(crop_x: 70, crop_width: 40) }

    it 'raises validation error' do
      expect_invalid_crop
    end
  end

  context 'when crop exceeds source image height' do
    let(:crop_params) { valid_crop_params.merge(crop_y: 50, crop_height: 40) }

    it 'raises validation error' do
      expect_invalid_crop
    end
  end

  def valid_crop_params
    {
      crop_x: 10,
      crop_y: 10,
      crop_width: 50,
      crop_height: 40
    }
  end

  def expect_invalid_crop
    expect { call_validator }.to raise_error(ValidationError) { |error|
      expect(error.message).to eq('Validation failed')
      expect(error.details).to eq(crop: [ 'is outside the image bounds' ])
    }
  end
end
