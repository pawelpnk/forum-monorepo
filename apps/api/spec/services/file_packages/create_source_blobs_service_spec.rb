RSpec.describe FilePackages::CreateSourceBlobsService do
  subject(:call_service) { described_class.new(files: files).call }

  let(:files) do
    [
      uploaded_file(filename: 'alpha.txt', content: 'alpha', content_type: 'text/plain'),
      uploaded_file(filename: 'beta.txt', content: 'beta', content_type: 'text/plain')
    ]
  end

  it 'creates one ActiveStorage blob per file and returns created blobs' do
    created_blobs = nil

    expect { created_blobs = call_service }.to change(ActiveStorage::Blob, :count).by(2)
    expect(created_blobs).to all(be_a(ActiveStorage::Blob))
  end

  it 'rewinds file tempfile when possible' do
    file = files.first

    file.tempfile.read
    allow(file.tempfile).to receive(:rewind).and_call_original

    described_class.new(files: [ file ]).call

    expect(file.tempfile).to have_received(:rewind).at_least(:once)
  end

  it 'uses tempfile IO, sanitized original filename, content type, and identify false' do
    blob = instance_double(ActiveStorage::Blob)
    file = uploaded_file(filename: '../secret.txt', content: 'secret', content_type: 'text/plain')

    allow(ActiveStorage::Blob).to receive(:create_and_upload!).and_return(blob)

    expect(described_class.new(files: [ file ]).call).to eq([ blob ])
    expect_tempfile_upload_attributes(file)
  end

  it 'uses file IO, fallback filenames, fallback content type, and identify false without tempfile' do
    file_one = StringIO.new('one')
    file_two = StringIO.new('two')

    allow(ActiveStorage::Blob).to receive(:create_and_upload!).and_return(instance_double(ActiveStorage::Blob))

    described_class.new(files: [ file_one, file_two ]).call

    expect(ActiveStorage::Blob).to have_received(:create_and_upload!).with(fallback_blob_attributes(file_one, 'file-1'))
    expect(ActiveStorage::Blob).to have_received(:create_and_upload!).with(fallback_blob_attributes(file_two, 'file-2'))
  end

  it 'purges blobs created before a later upload fails' do
    first_blob = instance_double(ActiveStorage::Blob, purge: true)

    allow(ActiveStorage::Blob).to receive(:create_and_upload!).and_return(first_blob)
    allow(ActiveStorage::Blob).to receive(:create_and_upload!).with(hash_including(io: files.second.tempfile)).and_raise(StandardError)

    expect { call_service }.to raise_error(StandardError)
    expect(first_blob).to have_received(:purge)
  end

  def uploaded_file(filename:, content:, content_type:)
    tempfile = Tempfile.new([ File.basename(filename, '.*'), File.extname(filename) ])
    tempfile.write(content)
    tempfile.rewind

    Rack::Test::UploadedFile.new(tempfile.path, content_type, original_filename: filename)
  end

  def fallback_blob_attributes(file, filename)
    {
      io: file,
      filename: filename,
      content_type: 'application/octet-stream',
      identify: false
    }
  end

  def expect_tempfile_upload_attributes(file)
    expect(ActiveStorage::Blob).to have_received(:create_and_upload!).with(
      io: file.tempfile,
      filename: 'secret.txt',
      content_type: 'text/plain',
      identify: false
    )
  end
end
