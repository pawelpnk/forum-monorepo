RSpec.describe FilePackages::ListQuery do
  describe '#call' do
    subject(:result) { described_class.new(user: user).call.to_a }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:older_package) { create(:file_package, user: user, name: 'Older', created_at: 2.days.ago) }
    let(:newer_package) { create(:file_package, user: user, name: 'Newer', created_at: 1.day.ago) }
    let(:other_package) { create(:file_package, user: other_user, name: 'Other', created_at: Time.current) }

    before do
      attach_archive(newer_package)
      older_package
      other_package
    end

    it 'returns only the given user file packages ordered by latest scope' do
      expect(result).to eq([ newer_package, older_package ])
    end

    it 'preloads attached archive' do
      package = result.first

      expect(package.association(:archive_attachment)).to be_loaded
      expect(package.archive_attachment.association(:blob)).to be_loaded
    end

    def attach_archive(package)
      package.archive.attach(
        io: StringIO.new('zip-content'),
        filename: package.archive_filename,
        content_type: 'application/zip'
      )
    end
  end
end
