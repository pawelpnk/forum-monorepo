RSpec.describe 'ActiveStorage URLs', type: :request do
  include Rails.application.routes.url_helpers

  subject(:perform_request) do
    host! public_host

    get rails_blob_path(user.avatar, only_path: true)
  end

  let(:public_host) { 'henryk164.mikrus.xyz:20164' }
  let(:user) { create(:user) }
  let(:file) { fixture_file_upload(Rails.root.join('spec/fixtures/files/avatar.jpg'), 'image/jpeg') }

  before do
    Media::ProcessAvatarService.new(user: user, file: file).call
  end

  it 'keeps the public port in ActiveStorage redirect URLs' do
    perform_request

    expect(response).to have_http_status(:found)
    expect(response.location).to start_with('http://henryk164.mikrus.xyz:20164/rails/active_storage/')
  end
end
