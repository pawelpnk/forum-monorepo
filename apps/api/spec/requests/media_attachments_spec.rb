require 'mini_magick'

RSpec.describe 'Image attachments', type: :request do
  let(:user) { create(:user) }
  let(:other_user) { create(:user) }
  let(:headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
  let(:image) { uploaded_image(filename: 'image.jpg', content_type: 'image/jpeg') }
  let(:topic) { create(:topic) }
  let(:lounge_post) { create(:lounge_post, user: other_user) }
  let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
  let(:unsupported_image) { uploaded_text_file(filename: 'image.gif', content_type: 'image/gif') }
  let(:public_api_url) { Rails.application.config.x.public_api_url }

  before do
    allow(Notifications::Publisher).to receive(:publish_created)
  end

  it 'creates a forum post with an image payload' do
    post "/topics/#{topic.id}/posts",
         params: { post: { body: 'Post with image', images: [ image ] } },
         headers: headers

    expect(response).to have_http_status(:created)
    expect(response_json['post']['images'].first['url']).to start_with("#{public_api_url}/rails/active_storage/")
    expect(Post.last.images).to be_attached
  end

  it 'creates a lounge post with an image payload' do
    post '/lounge_posts',
         params: { lounge_post: { body: 'Lounge with image', images: [ image ] } },
         headers: headers

    expect(response).to have_http_status(:created)
    expect(response_json['lounge_post']['images'].first['url']).to start_with("#{public_api_url}/rails/active_storage/")
    expect(LoungePost.last.images).to be_attached
  end

  it 'creates a lounge reply with an image payload' do
    post "/lounge_posts/#{lounge_post.id}/replies",
         params: { lounge_reply: { body: 'Reply with image', images: [ image ] } },
         headers: headers

    expect(response).to have_http_status(:created)
    expect(response_json['lounge_reply']['images'].first['url']).to start_with("#{public_api_url}/rails/active_storage/")
    expect(LoungeReply.last.images).to be_attached
  end

  it 'creates an image-only message' do
    post "/conversations/#{conversation.id}/messages",
         params: { message: { body: '', images: [ image ] } },
         headers: headers

    expect(response).to have_http_status(:created)
    expect(response_json['message']['body']).to eq('')
    expect(response_json['message']['images'].first['url']).to start_with("#{public_api_url}/rails/active_storage/")
    expect(Message.last.images).to be_attached
  end

  it 'rejects unsupported image uploads' do
    post "/topics/#{topic.id}/posts",
         params: { post: { body: 'Post with image', images: [ unsupported_image ] } },
         headers: headers

    expect(response).to have_http_status(:unprocessable_entity)
    expect(response_json['error']['details']).to have_key('images')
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
