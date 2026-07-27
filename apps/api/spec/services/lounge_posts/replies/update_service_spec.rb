RSpec.describe LoungePosts::Replies::UpdateService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        user: user,
        lounge_post_id: lounge_post.id,
        id: lounge_reply.id,
        attributes: attributes
      ).call
    end

    let(:author) { create(:user) }
    let(:user) { author }
    let(:lounge_post) { create(:lounge_post) }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, user: author, body: 'Original reply') }
    let(:attributes) { { body: 'Updated reply' } }

    before do
      allow(LoungeReply).to receive(:find_by!)
        .with(id: lounge_reply.id, lounge_post_id: lounge_post.id)
        .and_return(lounge_reply)
    end

    it 'finds the lounge reply with a scoped lookup' do
      call_service

      expect(LoungeReply).to have_received(:find_by!).with(
        id: lounge_reply.id,
        lounge_post_id: lounge_post.id
      )
    end

    context 'when the lounge reply cannot be edited by the user' do
      let(:user) { create(:user) }

      it 'raises a forbidden error' do
        expect { call_service }.to raise_error(ForbiddenError, 'You cannot edit this lounge reply')
      end
    end

    it 'updates the lounge reply with attributes' do
      call_service

      expect(lounge_reply.body).to eq('Updated reply')
    end

    it 'returns the lounge reply' do
      expect(call_service).to eq(lounge_reply)
    end
  end
end
