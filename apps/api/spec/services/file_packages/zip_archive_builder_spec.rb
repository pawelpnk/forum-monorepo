require 'zip'

# rubocop:disable RSpec/MultipleExpectations
RSpec.describe FilePackages::ZipArchiveBuilder do
  subject(:call_service) do
    described_class.new(
      file_package: file_package,
      password: password
    ).call
  end

  let(:file_package) { create(:file_package) }
  let(:password) { 'zip-password' }

  before do
    attach_source_file(file_package, filename: 'alpha.txt', content: 'alpha content')
    attach_source_file(file_package, filename: 'beta.txt', content: 'beta content')
  end

  it 'builds a password-protected ZIP buffer with each source file attachment' do
    expect(read_zip_entries(call_service, password)).to eq(
      'alpha.txt' => 'alpha content',
      'beta.txt' => 'beta content'
    )
  end

  it 'uses Zip::TraditionalEncrypter with the password' do
    allow(Zip::TraditionalEncrypter).to receive(:new).and_call_original

    call_service

    expect(Zip::TraditionalEncrypter).to have_received(:new).with(password)
  end

  it 'uses the archive entry name generator for entry names' do
    entry_name_generator = stub_entry_name_generator

    expect(read_zip_entries(call_service, password)).to eq(generated_entry_contents)
    expect_entry_names_generated(entry_name_generator)
  end

  it 'downloads blob content while writing ZIP entries' do
    attachments = stub_source_file_downloads

    call_service

    expect_downloads_for(attachments)
  end

  it 'includes blobs on the source file attachments relation' do
    attachments = source_file_attachments
    relation = stub_source_file_attachments(attachments)

    call_service

    expect(relation).to have_received(:includes).with(:blob)
  end

  def attach_source_file(package, filename:, content:)
    package.source_files.attach(
      io: StringIO.new(content),
      filename: filename,
      content_type: 'text/plain'
    )
  end

  def source_file_attachments
    file_package.source_files.attachments.includes(:blob).to_a
  end

  def stub_entry_name_generator
    entry_name_generator = instance_double(FilePackages::ArchiveEntryNameGenerator)

    allow(FilePackages::ArchiveEntryNameGenerator).to receive(:new).and_return(entry_name_generator)
    allow(entry_name_generator).to receive(:call) do |filename|
      filename == 'alpha.txt' ? 'first.txt' : 'second.txt'
    end

    entry_name_generator
  end

  def generated_entry_contents
    {
      'first.txt' => 'alpha content',
      'second.txt' => 'beta content'
    }
  end

  def expect_entry_names_generated(entry_name_generator)
    expect(entry_name_generator).to have_received(:call).with('alpha.txt')
    expect(entry_name_generator).to have_received(:call).with('beta.txt')
  end

  def stub_source_file_downloads
    source_file_attachments.tap do |attachments|
      attachments.each do |attachment|
        allow(attachment.blob).to receive(:download).and_call_original
      end
      stub_source_file_attachments(attachments)
    end
  end

  def expect_downloads_for(attachments)
    attachments.each do |attachment|
      expect(attachment.blob).to have_received(:download)
    end
  end

  def stub_source_file_attachments(attachments)
    relation = instance_double(ActiveRecord::Relation)

    allow(relation).to receive(:includes).with(:blob).and_return(relation)
    allow(relation).to receive(:find_each) do |&block|
      attachments.each(&block)
    end
    allow(file_package.source_files).to receive(:attachments).and_return(relation)

    relation
  end

  def read_zip_entries(zip_buffer, password)
    entries = {}
    zip_buffer.rewind

    Zip::InputStream.open(zip_buffer, decrypter: Zip::TraditionalDecrypter.new(password)) do |input|
      while (entry = input.get_next_entry)
        entries[entry.name] = input.read
      end
    end

    entries
  end
end
# rubocop:enable RSpec/MultipleExpectations
