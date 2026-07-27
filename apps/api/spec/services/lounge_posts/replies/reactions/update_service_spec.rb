RSpec.describe LoungePosts::Replies::Reactions::UpdateService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        user: user,
        lounge_post_id: lounge_post.id,
        lounge_reply_id: lounge_reply.id,
        kind: kind
      ).call
    end

    let(:user) { create(:user) }
    let(:author) { create(:user) }
    let(:lounge_post) { create(:lounge_post) }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, user: author) }
    let(:kind) { 'like' }
    let(:toggle_service) { instance_double(Reactions::ToggleService, call: true) }

    before do
      allow(LoungeReply).to receive(:find_by!)
        .with(id: lounge_reply.id, lounge_post_id: lounge_post.id)
        .and_return(lounge_reply)
      allow(Reactions::ToggleService).to receive(:new).and_return(toggle_service)
    end

    it 'finds the lounge reply with a scoped lookup' do
      call_service

      expect(LoungeReply).to have_received(:find_by!).with(
        id: lounge_reply.id,
        lounge_post_id: lounge_post.id
      )
    end

    context 'when the lounge reply cannot be reacted to by the user' do
      let(:user) { author }

      it 'raises a forbidden error' do
        expect { call_service }.to raise_error(ForbiddenError, 'You cannot react to your own content')
      end
    end

    it 'calls the reaction toggle service' do
      call_service

      expect(Reactions::ToggleService).to have_received(:new).with(
        user: user,
        reactable: lounge_reply,
        kind: kind
      )
      expect(toggle_service).to have_received(:call)
    end

    it 'returns the reloaded lounge reply' do
      allow(lounge_reply).to receive(:reload).and_call_original

      expect(call_service).to eq(lounge_reply)
      expect(lounge_reply).to have_received(:reload)
    end
  end
end
