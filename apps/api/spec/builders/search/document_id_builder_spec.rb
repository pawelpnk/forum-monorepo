RSpec.describe Search::DocumentIdBuilder do
  describe '#call' do
    subject(:document_id) { described_class.new(record).call }

    let(:author) { create(:user) }
    let(:topic) { create(:topic, user: author) }
    let(:post_record) { create(:post, topic: topic, user: author) }
    let(:lounge_post) { create(:lounge_post, user: author) }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, user: author) }
    let(:record) { author }

    context 'with a user record' do
      let(:record) { author }

      it 'builds user id' do
        expect(document_id).to eq("user:#{author.id}")
      end
    end

    context 'with a topic record' do
      let(:record) { topic }

      it 'builds topic id' do
        expect(document_id).to eq("topic:#{topic.id}")
      end
    end

    context 'with a forum post record' do
      let(:record) { post_record }

      it 'builds forum post id' do
        expect(document_id).to eq("forum_post:#{post_record.id}")
      end
    end

    context 'with a lounge post record' do
      let(:record) { lounge_post }

      it 'builds lounge post id' do
        expect(document_id).to eq("lounge_post:#{lounge_post.id}")
      end
    end

    context 'with a lounge reply record' do
      let(:record) { lounge_reply }

      it 'builds lounge reply id' do
        expect(document_id).to eq("lounge_reply:#{lounge_reply.id}")
      end
    end

    context 'with an unsupported record' do
      let(:record) { Object.new }

      it 'raises for unsupported record' do
        expect { document_id }.to raise_error(ArgumentError, 'Unsupported search record: Object')
      end
    end
  end
end
