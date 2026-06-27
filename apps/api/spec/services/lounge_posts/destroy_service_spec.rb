RSpec.describe LoungePosts::DestroyService do
  describe '#call' do
    subject(:call_service) { described_class.new(current_user: current_user, id: lounge_post.id).call }

    let(:current_user) { create(:user, :admin) }
    let(:lounge_post) { create(:lounge_post) }

    before do
      allow(LoungePost).to receive(:find).with(lounge_post.id).and_return(lounge_post)
    end

    it 'finds lounge post with LoungePost.find' do
      call_service

      expect(LoungePost).to have_received(:find).with(lounge_post.id)
    end

    context 'when the lounge post cannot be deleted by the user' do
      let(:current_user) { create(:user) }

      it 'raises ForbiddenError' do
        expect { call_service }.to raise_error(ForbiddenError, 'You cannot delete this lounge post')
      end
    end

    it 'destroys lounge post' do
      lounge_post

      expect { call_service }.to change(LoungePost, :count).by(-1)
    end
  end
end
