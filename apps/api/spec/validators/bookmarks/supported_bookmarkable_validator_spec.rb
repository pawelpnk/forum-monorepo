RSpec.describe Bookmarks::SupportedBookmarkableValidator do
  describe '#call' do
    subject(:result) { described_class.new(record: record).call }

    context 'with supported records' do
      let(:records) do
        [
          Topic.new,
          Post.new,
          LoungePost.new,
          LoungeReply.new
        ]
      end

      it 'does not raise' do
        records.each do |supported_record|
          expect { described_class.new(record: supported_record).call }.not_to raise_error
        end
      end
    end

    context 'with an unsupported record' do
      let(:record) { User.new }

      it 'raises an argument error' do
        expect { result }.to raise_error(
          ArgumentError,
          'Unsupported bookmarkable: User'
        )
      end
    end
  end
end
