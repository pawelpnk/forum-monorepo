# rubocop:disable RSpec/ExampleLength, RSpec/MultipleExpectations
RSpec.describe 'File packages', type: :request do
  let(:user) { create(:user) }
  let(:other_user) { create(:user) }
  let(:headers) { auth_headers(user) }
  let(:other_headers) { auth_headers(other_user) }
  let(:file) { uploaded_text_file(filename: '../secret note.txt', content: 'secret', content_type: 'text/plain') }

  describe 'POST /file_packages' do
    subject(:perform_request) do
      post '/file_packages', params: params, headers: headers
    end

    let(:params) do
      {
        file_package: {
          name: '../Quarterly package',
          files: [ file ],
          password: 'user-password',
          public_access: 'true'
        }
      }
    end

    it 'requires authentication' do
      expect do
        post '/file_packages', params: params
      end.not_to change(FilePackage, :count)

      expect_api_error(code: 'unauthorized', status: :unauthorized)
    end

    it 'creates a pending package, sanitizes names, creates a token, and enqueues a build job' do
      expect { perform_request }
        .to change(FilePackage, :count).by(1)
        .and change(ActiveStorage::Attachment, :count).by(1)
        .and change(FilePackages::BuildArchiveJob.jobs, :size).by(1)

      package = FilePackage.last
      expect(response).to have_http_status(:created)
      expect(package).to have_attributes(
        user_id: user.id,
        name: 'Quarterly package',
        status: FilePackage::PENDING_STATUS,
        public_access: true
      )
      expect(package.download_token).to match(/\A[-_A-Za-z0-9]+\z/)
      expect(package.download_token).not_to eq(package.id.to_s)
      expect(package.source_files.first.filename.to_s).to eq('secret note.txt')
      expect(response_json['file_package']).not_to have_key('password')
      expect(response_json['file_package']).not_to have_key('password_digest')
      expect(response_json['file_package']).not_to have_key('password_hash')
      expect(response_json['file_package']['download_url']).to eq(download_url_for(package))
    end

    it 'validates name, files, and public_access' do
      post '/file_packages',
           params: { file_package: { name: '', files: [], public_access: 'maybe' } },
           headers: headers

      expect(response).to have_http_status(:unprocessable_entity)
      expect(response_json['error']['details']).to include('name', 'files', 'public_access')
    end

    it 'rejects total uploads over 30 MB' do
      post '/file_packages',
           params: {
             file_package: {
               name: 'Large package',
               files: [ uploaded_sparse_file(size: FilePackage::MAX_SOURCE_FILES_BYTE_SIZE + 1) ],
               public_access: 'true'
             }
           },
           headers: headers

      expect(response).to have_http_status(:unprocessable_entity)
      expect(response_json['error']['details']).to include('files')
    end

    it 'rejects users with 15 existing packages' do
      create_list(:file_package, FilePackage::MAX_PACKAGES_PER_USER, user: user)

      expect { perform_request }.not_to change(FilePackage, :count)

      expect(response).to have_http_status(:unprocessable_entity)
      expect(response_json['error']['details']).to include('base')
    end
  end

  describe 'GET /file_packages' do
    it 'lists only current user packages' do
      own_package = create(:file_package, user: user, name: 'Mine')
      create(:file_package, user: other_user, name: 'Not mine')

      get '/file_packages', headers: headers

      expect(response).to have_http_status(:ok)
      expect(response_json['file_packages'].pluck('id')).to eq([ own_package.id ])
      expect(response_json['file_packages'].first).to include(
        'name' => 'Mine',
        'download_url' => download_url_for(own_package)
      )
    end
  end

  describe 'GET /file_packages/:download_token/download' do
    let(:package) { create(:file_package, user: user, name: 'Private docs', public_access: true) }

    before do
      attach_archive(package, content: 'zip-content')
      package.update!(status: FilePackage::READY_STATUS)
    end

    it 'downloads a ready public package by token for a guest' do
      get "/file_packages/#{package.download_token}/download"

      expect(response).to have_http_status(:ok)
      expect(response.body).to eq('zip-content')
      expect(response.headers['Content-Disposition']).to include('attachment')
      expect(response.headers['Content-Disposition']).to include('Private docs.zip')
    end

    it 'increments download counters' do
      expect do
        get "/file_packages/#{package.download_token}/download"
      end.to change { package.reload.download_count }.by(1)

      expect(package.reload.last_downloaded_at).to be_present
    end

    it 'allows a private package owner to download' do
      package.update!(public_access: false)

      get "/file_packages/#{package.download_token}/download", headers: headers

      expect(response).to have_http_status(:ok)
      expect(response.body).to eq('zip-content')
    end

    it 'forbids private package download for guests and other users' do
      package.update!(public_access: false)

      get "/file_packages/#{package.download_token}/download"
      expect(response).to have_http_status(:forbidden)

      get "/file_packages/#{package.download_token}/download", headers: other_headers
      expect(response).to have_http_status(:forbidden)
    end

    it 'rejects packages that are not ready' do
      package.update!(status: FilePackage::PROCESSING_STATUS)

      get "/file_packages/#{package.download_token}/download"

      expect_api_error(code: 'file_package_not_ready', status: :conflict)
    end
  end

  describe 'PATCH /file_packages/:id/visibility' do
    let(:package) { create(:file_package, user: user, public_access: true) }

    it 'toggles visibility for the owner' do
      patch "/file_packages/#{package.id}/visibility",
            params: { file_package: { public_access: false } },
            headers: headers

      expect(response).to have_http_status(:ok)
      expect(package.reload.public_access).to be(false)
      expect(response_json['file_package']).to include('public_access' => false)
    end

    it 'forbids other users' do
      patch "/file_packages/#{package.id}/visibility",
            params: { file_package: { public_access: false } },
            headers: other_headers

      expect(response).to have_http_status(:forbidden)
    end
  end

  describe 'DELETE /file_packages/:id' do
    let(:package) { create(:file_package, user: user) }

    before do
      package.source_files.attach(io: StringIO.new('source'), filename: 'source.txt', content_type: 'text/plain')
      attach_archive(package)
    end

    it 'deletes the package and purges source and generated attachments' do
      expect do
        delete "/file_packages/#{package.id}", headers: headers
      end.to change(FilePackage, :count).by(-1)
        .and change(ActiveStorage::Blob, :count).by(-2)

      expect(response).to have_http_status(:no_content)
    end

    it 'forbids other users' do
      delete "/file_packages/#{package.id}", headers: other_headers

      expect(response).to have_http_status(:forbidden)
      expect(package.reload).to be_present
    end
  end

  def auth_headers(auth_user)
    { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: auth_user).call}" }
  end

  def uploaded_text_file(filename:, content:, content_type:)
    tempfile = Tempfile.new([ File.basename(filename, '.*'), File.extname(filename) ])
    tempfile.write(content)
    tempfile.rewind

    Rack::Test::UploadedFile.new(tempfile.path, content_type, original_filename: filename)
  end

  def uploaded_sparse_file(size:)
    tempfile = Tempfile.new([ 'large-package-file', '.bin' ])
    tempfile.binmode
    tempfile.truncate(size)
    tempfile.rewind

    Rack::Test::UploadedFile.new(tempfile.path, 'application/octet-stream', original_filename: 'large.bin')
  end

  def attach_archive(package, content: 'zip')
    package.archive.attach(
      io: StringIO.new(content),
      filename: package.archive_filename,
      content_type: 'application/zip'
    )
  end

  def download_url_for(package)
    public_api_url = Rails.configuration.x.public_api_url.to_s.delete_suffix('/')

    "#{public_api_url}/file_packages/#{package.download_token}/download"
  end
end
# rubocop:enable RSpec/ExampleLength, RSpec/MultipleExpectations
