RSpec.describe ApplicationController, type: :controller do
  controller do
    def manual_forbidden
      render_forbidden(message: 'You cannot do that')
    end

    def forbidden_error
      raise ForbiddenError.new(
        'Custom forbidden',
        code: 'custom_forbidden',
        details: { reason: 'locked' }
      )
    end

    def record_invalid
      user = User.new
      user.errors.add(:username, 'is missing')

      raise ActiveRecord::RecordInvalid.new(user)
    end

    def validation_error
      raise ValidationError.new(
        'Custom validation failed',
        details: { images: [ 'must be a JPG or PNG image' ] }
      )
    end
  end

  before do
    routes.draw do
      get 'manual_forbidden' => 'anonymous#manual_forbidden'
      get 'forbidden_error' => 'anonymous#forbidden_error'
      get 'record_invalid' => 'anonymous#record_invalid'
      get 'validation_error' => 'anonymous#validation_error'
    end
  end

  describe '#render_forbidden' do
    it 'returns the canonical forbidden error shape for manual guards' do
      get :manual_forbidden

      expect(response).to have_http_status(:forbidden)
      expect(JSON.parse(response.body)['error']).to eq(
        'code' => 'forbidden',
        'message' => 'You cannot do that',
        'details' => {}
      )
    end
  end

  describe 'ForbiddenError rescue' do
    it 'returns the error code, message, and details through the canonical renderer' do
      get :forbidden_error

      expect(response).to have_http_status(:forbidden)
      expect(JSON.parse(response.body)['error']).to eq(
        'code' => 'custom_forbidden',
        'message' => 'Custom forbidden',
        'details' => { 'reason' => 'locked' }
      )
    end
  end

  describe 'RecordInvalid rescue' do
    it 'returns the canonical validation error shape with record errors' do
      get :record_invalid

      expect(response).to have_http_status(:unprocessable_entity)
      expect(JSON.parse(response.body)['error']).to eq(
        'code' => 'validation_error',
        'message' => 'Validation failed',
        'details' => { 'username' => [ 'Username is missing' ] }
      )
    end
  end

  describe 'ValidationError rescue' do
    it 'returns the canonical validation error shape with exception details' do
      get :validation_error

      expect(response).to have_http_status(:unprocessable_entity)
      expect(JSON.parse(response.body)['error']).to eq(
        'code' => 'validation_error',
        'message' => 'Custom validation failed',
        'details' => { 'images' => [ 'must be a JPG or PNG image' ] }
      )
    end
  end
end
