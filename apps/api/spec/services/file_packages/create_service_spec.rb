RSpec.describe FilePackages::CreateService do
  subject(:call_service) do
    described_class.new(
      user: user,
      name: name,
      files: files,
      password: password,
      public_access: public_access
    ).call
  end

  let(:user) { create(:user) }
  let(:name) { '../Quarterly package' }
  let(:files) { [ uploaded_file(filename: '../secret note.txt', content: 'secret', content_type: 'text/plain') ] }
  let(:password) { 'user-password' }
  let(:public_access) { 'true' }

  it 'creates a pending file package, attaches source blobs, enqueues the build job, and returns the package' do
    file_package = create_file_package_with_expected_changes

    expect(file_package).to eq(FilePackage.last)
    expect(file_package).to have_attributes(expected_file_package_attributes)
    expect(file_package.source_files.first.filename.to_s).to eq('secret note.txt')
    expect(enqueued_password).to eq(password)
  end

  it 'initializes and validates the create form' do
    form = stub_create_form

    call_service

    expect_create_form_initialized
    expect(form).to have_received(:validate!)
  end

  it 'creates source blobs using the source blobs creator' do
    form = stub_create_form
    stub_source_blobs_creator

    call_service

    expect(FilePackages::CreateSourceBlobsService).to have_received(:new).with(files: form.files)
  end

  it 'purges created source blobs and re-raises when an error happens before package persistence' do
    error = StandardError.new('build failed')
    source_blob = instance_double(ActiveStorage::Blob, purge: true)

    stub_file_package_build(save_error: error)
    stub_create_form(form_user: form_user)
    stub_source_blobs_creator([ source_blob ])

    expect { call_service }.to raise_error(error)
    expect(source_blob).to have_received(:purge)
  end

  it 'does not purge source blobs and re-raises when the package is already persisted' do
    source_blob = instance_double(ActiveStorage::Blob, purge: true)
    error = StandardError.new('enqueue failed')

    stub_persisted_package_enqueue_failure(source_blob, error)

    expect { call_service }.to raise_error(error)
    expect(source_blob).not_to have_received(:purge)
  end

  def uploaded_file(filename:, content:, content_type:)
    tempfile = Tempfile.new([ File.basename(filename, '.*'), File.extname(filename) ])
    tempfile.write(content)
    tempfile.rewind

    Rack::Test::UploadedFile.new(tempfile.path, content_type, original_filename: filename)
  end

  def create_file_package_with_expected_changes
    file_package = nil

    expect { file_package = call_service }
      .to change(FilePackage, :count).by(1)
      .and change(ActiveStorage::Blob, :count).by(1)
      .and change(FilePackages::BuildArchiveJob.jobs, :size).by(1)

    file_package
  end

  def expected_file_package_attributes
    {
      user_id: user.id,
      name: 'Quarterly package',
      status: FilePackage::PENDING_STATUS,
      public_access: true,
      source_files_byte_size: files.sum(&:size)
    }
  end

  def enqueued_password
    encrypted_password = FilePackages::BuildArchiveJob.jobs.last['args'].second

    FilePackages::PasswordPayloadEncryptor.decrypt(encrypted_password)
  end

  def stub_create_form(form_user: user)
    instance_double(
      FilePackages::CreateForm,
      user: form_user,
      name: 'Quarterly package',
      files: files,
      password: password,
      public_access: true,
      total_file_size: files.sum(&:size),
      validate!: true
    ).tap do |form|
      allow(FilePackages::CreateForm).to receive(:new).and_return(form)
    end
  end

  def stub_source_blobs_creator(source_blobs = [])
    creator = instance_double(FilePackages::CreateSourceBlobsService, call: source_blobs)

    allow(FilePackages::CreateSourceBlobsService).to receive(:new).and_return(creator)

    creator
  end

  def expect_create_form_initialized
    expect(FilePackages::CreateForm).to have_received(:new).with(
      user: user,
      name: name,
      files: files,
      password: password,
      public_access: public_access
    )
  end

  def form_user
    @form_user ||= instance_double(User, file_packages: file_packages)
  end

  def file_packages
    @file_packages ||= instance_double(ActiveRecord::Associations::CollectionProxy)
  end

  def source_files
    @source_files ||= instance_double(ActiveStorage::Attached::Many, attach: true)
  end

  def stub_file_package_build(save_error: nil, persisted: false)
    file_package = instance_double(
      FilePackage,
      id: 123,
      source_files: source_files,
      save!: true,
      persisted?: persisted
    )

    allow(file_package).to receive(:save!).and_raise(save_error) if save_error
    allow(file_packages).to receive(:build).and_return(file_package)
  end

  def stub_persisted_package_enqueue_failure(source_blob, error)
    stub_file_package_build(persisted: true)
    stub_create_form(form_user: form_user)
    stub_source_blobs_creator([ source_blob ])
    allow(FilePackages::BuildArchiveJob).to receive(:perform_async).and_raise(error)
  end
end
