RSpec.describe LoungePosts::UpdateService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        current_user: current_user,
        id: lounge_post.id,
        attributes: attributes
      ).call
    end

    let(:current_user) { author }
    let(:author) { create(:user) }
    let(:lounge_post) { create(:lounge_post, user: author, body: 'Original body') }
    let(:attributes) { { body: 'Updated body' } }

    before do
      allow(LoungePost).to receive(:find).with(lounge_post.id).and_return(lounge_post)
      allow(LoungePostBlueprint).to receive(:render_as_hash)
    end

    it 'finds lounge post with LoungePost.find' do
      call_service

      expect(LoungePost).to have_received(:find).with(lounge_post.id)
    end

    context 'when the lounge post cannot be edited by the user' do
      let(:current_user) { create(:user) }

      it 'raises ForbiddenError' do
        expect { call_service }.to raise_error(ForbiddenError, 'You cannot edit this lounge post')
      end
    end

    it 'updates lounge post with attributes' do
      call_service

      expect(lounge_post.reload.body).to eq('Updated body')
    end

    it 'returns lounge post' do
      expect(call_service).to eq(lounge_post)
    end

    it 'does not serialize lounge post' do
      call_service

      expect(LoungePostBlueprint).not_to have_received(:render_as_hash)
    end
  end
end
