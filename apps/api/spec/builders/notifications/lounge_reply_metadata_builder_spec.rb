RSpec.describe Notifications::LoungeReplyMetadataBuilder do
  describe '#call' do
    subject(:metadata) { described_class.new(lounge_reply: lounge_reply).call }

    let(:post_author) { create(:user, username: 'author', email: 'author@example.com') }
    let(:reply_author) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:body) { 'Reply body' }
    let(:lounge_post) { create(:lounge_post, user: post_author) }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, user: reply_author, body: body) }

    it 'builds metadata with lounge_post_id' do
      expect(metadata[:lounge_post_id]).to eq(lounge_post.id)
    end

    it 'builds metadata with lounge_reply_id' do
      expect(metadata[:lounge_reply_id]).to eq(lounge_reply.id)
    end

    context 'with a long reply body' do
      let(:body) { 'a' * 130 }

      it 'includes truncated excerpt' do
        expect(metadata[:excerpt]).to eq(body.truncate(120))
        expect(metadata[:excerpt].length).to eq(120)
      end
    end

    it 'includes actor_username' do
      expect(metadata[:actor_username]).to eq('alice')
    end

    it 'includes target_type lounge_reply' do
      expect(metadata[:target_type]).to eq('lounge_reply')
    end
  end
end
