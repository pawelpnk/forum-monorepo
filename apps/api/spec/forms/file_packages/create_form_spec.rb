RSpec.describe FilePackages::CreateForm do
  subject(:form) do
    described_class.new(
      user: user,
      name: name,
      files: files,
      password: password,
      public_access: public_access
    )
  end

  let(:user) { create(:user) }
  let(:name) { '../Quarterly package' }
  let(:files) { [ sized_file(12) ] }
  let(:password) { 12345 }
  let(:public_access) { 'true' }

  it 'sanitizes name using the file package filename sanitizer' do
    allow(FilePackage).to receive(:sanitize_filename).and_call_original

    expect(form.name).to eq('Quarterly package')
    expect(FilePackage).to have_received(:sanitize_filename).with(name, fallback: '')
  end

  it 'normalizes files and converts password to string' do
    upload = sized_file(7)
    normalized_form = form_with(files: [ upload, nil, '' ], password: 12345)

    expect(normalized_form.files).to eq([ upload ])
    expect(normalized_form.password).to eq('12345')
  end

  it 'parses truthy public_access values' do
    [ true, 'true', '1', 1 ].each do |value|
      parsed_form = described_class.new(user: user, name: name, files: files, password: password, public_access: value)

      expect(parsed_form.public_access).to be(true)
    end
  end

  it 'parses falsey public_access values' do
    [ false, 'false', '0', 0 ].each do |value|
      parsed_form = described_class.new(user: user, name: name, files: files, password: password, public_access: value)

      expect(parsed_form.public_access).to be(false)
    end
  end

  it 'sets public_access to nil for invalid values' do
    parsed_form = described_class.new(user: user, name: name, files: files, password: password, public_access: 'maybe')

    expect(parsed_form.public_access).to be_nil
  end

  it 'calculates total file size from files that respond to size' do
    sized_form = form_with(files: [ sized_file(10), Object.new, sized_file(15) ])

    expect(sized_form.total_file_size).to eq(25)
  end

  it 'raises validation details when name is blank' do
    invalid_form = described_class.new(user: user, name: '', files: files, password: password, public_access: public_access)

    expect_validation_error(invalid_form, :name)
  end

  it 'raises validation details when files are empty' do
    invalid_form = described_class.new(user: user, name: name, files: [], password: password, public_access: public_access)

    expect_validation_error(invalid_form, :files)
  end

  it 'raises validation details when total size exceeds the limit' do
    expect_validation_error(form_with(files: [ oversized_file ]), :files)
  end

  it 'raises validation details when public_access is invalid' do
    invalid_form = described_class.new(user: user, name: name, files: files, password: password, public_access: 'maybe')

    expect_validation_error(invalid_form, :public_access)
  end

  it 'raises validation details when the package limit is reached' do
    create_list(:file_package, FilePackage::MAX_PACKAGES_PER_USER, user: user)

    expect_validation_error(form, :base)
  end

  def sized_file(size)
    Object.new.tap do |file|
      file.define_singleton_method(:size) { size }
    end
  end

  def oversized_file
    sized_file(FilePackage::MAX_SOURCE_FILES_BYTE_SIZE + 1)
  end

  def form_with(overrides)
    attributes = {
      user: user,
      name: name,
      files: files,
      password: password,
      public_access: public_access
    }.merge(overrides)

    described_class.new(**attributes)
  end

  def expect_validation_error(invalid_form, detail_key)
    expect { invalid_form.validate! }.to raise_error(ValidationError) { |error|
      expect(error.message).to eq('File package is invalid')
      expect(error.details).to include(detail_key)
    }
  end
end
