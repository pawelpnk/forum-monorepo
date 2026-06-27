RSpec.describe LoungePosts::Replies::DestroyService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        user: user,
        lounge_post_id: lounge_post.id,
        id: lounge_reply.id
      ).call
    end

    let(:user) { create(:user, :admin) }
    let(:lounge_post) { create(:lounge_post) }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post) }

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

    context 'when the lounge reply cannot be deleted by the user' do
      let(:user) { create(:user) }

      it 'raises a forbidden error' do
        expect { call_service }.to raise_error(ForbiddenError, 'You cannot delete this lounge reply')
      end
    end

    it 'destroys the lounge reply' do
      lounge_reply

      expect { call_service }.to change(LoungeReply, :count).by(-1)
    end
  end
end
