RSpec.describe Search::DocumentIdBuilder do
  describe '#call' do
    let(:author) { create(:user) }
    let(:topic) { create(:topic, user: author) }
    let(:post_record) { create(:post, topic: topic, user: author) }
    let(:lounge_post) { create(:lounge_post, user: author) }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, user: author) }

    it 'builds user id' do
      expect(described_class.new(author).call).to eq("user:#{author.id}")
    end

    it 'builds topic id' do
      expect(described_class.new(topic).call).to eq("topic:#{topic.id}")
    end

    it 'builds forum post id' do
      expect(described_class.new(post_record).call).to eq("forum_post:#{post_record.id}")
    end

    it 'builds lounge post id' do
      expect(described_class.new(lounge_post).call).to eq("lounge_post:#{lounge_post.id}")
    end

    it 'builds lounge reply id' do
      expect(described_class.new(lounge_reply).call).to eq("lounge_reply:#{lounge_reply.id}")
    end

    it 'raises for unsupported record' do
      expect { described_class.new(Object.new).call }.to raise_error(ArgumentError, 'Unsupported search record: Object')
    end
  end
end
