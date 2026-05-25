require 'mini_magick'

RSpec.describe 'Account avatar', type: :request do
  subject(:perform_request) do
    post '/account/avatar', params: params, headers: headers
  end

  let(:user) { create(:user) }
  let(:headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
  let(:file) { uploaded_image(filename: 'avatar.jpg', content_type: 'image/jpeg') }
  let(:params) { { avatar: { file: file } } }
  let(:public_api_url) { Rails.application.config.x.public_api_url }

  describe 'POST /account/avatar' do
    it 'uploads an avatar and returns avatar_url' do
      expect { perform_request }.to change(ActiveStorage::Attachment, :count).by(1)

      expect(response).to have_http_status(:ok)
      expect(response_json['user']['avatar_url']).to start_with("#{public_api_url}/rails/active_storage/")
      expect(user.reload.avatar).to be_attached
    end

    context 'with unsupported upload' do
      let(:file) { uploaded_text_file(filename: 'avatar.gif', content_type: 'image/gif') }

      it 'returns validation error' do
        perform_request

        expect(response).to have_http_status(:unprocessable_entity)
        expect(response_json['error']['details']).to have_key('avatar')
      end
    end

    context 'with invalid crop' do
      let(:params) do
        {
          avatar: {
            file: file,
            crop_x: 0,
            crop_y: 0,
            crop_width: 200,
            crop_height: 200
          }
        }
      end

      it 'returns validation error' do
        perform_request

        expect(response).to have_http_status(:unprocessable_entity)
        expect(response_json['error']['details']).to have_key('crop')
      end
    end
  end

  describe 'DELETE /account/avatar' do
    subject(:perform_request) do
      delete '/account/avatar', headers: headers
    end

    before do
      Media::ProcessAvatarService.new(user: user, file: file).call
    end

    it 'removes the current avatar' do
      expect { perform_request }.to change(ActiveStorage::Attachment, :count).by(-1)

      expect(response).to have_http_status(:ok)
      expect(response_json['user']['avatar_url']).to be_nil
      expect(user.reload.avatar).not_to be_attached
    end
  end

  def uploaded_image(filename:, content_type:)
    tempfile = Tempfile.new([ File.basename(filename, '.*'), File.extname(filename) ])
    create_image(tempfile.path, width: 40, height: 40)

    Rack::Test::UploadedFile.new(tempfile.path, content_type, original_filename: filename)
  end

  def uploaded_text_file(filename:, content_type:)
    tempfile = Tempfile.new([ File.basename(filename, '.*'), File.extname(filename) ])
    tempfile.write('not an image')
    tempfile.rewind

    Rack::Test::UploadedFile.new(tempfile.path, content_type, original_filename: filename)
  end

  def create_image(path, width:, height:)
    MiniMagick::Tool.new('magick') do |magick|
      magick.size "#{width}x#{height}"
      magick.xc 'white'
      magick << path
    end
  end
end
