RSpec.describe LoungePosts::TargetUrlBuilder do
  subject(:result) { described_class.new(record: record).call }

  context 'with a lounge post' do
    let(:record) { create(:lounge_post) }

    it 'builds the thread URL' do
      expect(result).to eq("/lounge/posts/#{record.id}")
    end
  end

  context 'with a lounge reply' do
    let(:lounge_post) { create(:lounge_post) }
    let(:record) { create(:lounge_reply, lounge_post: lounge_post) }

    it 'builds the parent thread URL with a reply hash' do
      expect(result).to eq("/lounge/posts/#{lounge_post.id}#lounge-reply-#{record.id}")
    end
  end

  context 'with an unsupported record' do
    let(:record) { create(:topic) }

    it 'raises a clear error' do
      expect { result }.to raise_error(
        ArgumentError,
        'Unsupported lounge target: Topic'
      )
    end
  end
end
