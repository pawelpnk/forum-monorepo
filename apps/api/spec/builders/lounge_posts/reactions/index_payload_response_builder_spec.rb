RSpec.describe LoungePosts::Reactions::IndexPayloadResponseBuilder do
  describe '#call' do
    subject(:call_builder) do
      described_class.new(
        lounge_post_id: lounge_post.id
      ).call
    end

    let(:lounge_post) { create(:lounge_post) }
    let(:likes) { [ { id: 1, username: 'alice' } ] }
    let(:dislikes) { [ { id: 2, username: 'bob' } ] }
    let(:like_payload_builder) { instance_double(Reactions::UsersByKindPayloadBuilder, call: likes) }
    let(:dislike_payload_builder) { instance_double(Reactions::UsersByKindPayloadBuilder, call: dislikes) }

    before do
      allow(LoungePost).to receive(:find).with(lounge_post.id).and_return(lounge_post)
      allow(Reactions::UsersByKindPayloadBuilder).to receive(:new)
        .with(reactable: lounge_post, kind: 'like')
        .and_return(like_payload_builder)
      allow(Reactions::UsersByKindPayloadBuilder).to receive(:new)
        .with(reactable: lounge_post, kind: 'dislike')
        .and_return(dislike_payload_builder)
    end

    it 'finds the lounge post internally' do
      call_builder

      expect(LoungePost).to have_received(:find).with(lounge_post.id)
    end

    it 'calls the users payload builder for likes' do
      call_builder

      expect(Reactions::UsersByKindPayloadBuilder).to have_received(:new).with(
        reactable: lounge_post,
        kind: 'like'
      )
      expect(like_payload_builder).to have_received(:call)
    end

    it 'calls the users payload builder for dislikes' do
      call_builder

      expect(Reactions::UsersByKindPayloadBuilder).to have_received(:new).with(
        reactable: lounge_post,
        kind: 'dislike'
      )
      expect(dislike_payload_builder).to have_received(:call)
    end

    it 'returns likes and dislikes payload' do
      expect(call_builder).to eq(likes: likes, dislikes: dislikes)
    end
  end
end
