RSpec.describe Posts::Reactions::IndexPayloadResponseBuilder do
  describe '#call' do
    subject(:call_builder) do
      described_class.new(
        topic_id: topic.id,
        post_id: post_record.id
      ).call
    end

    let(:topic) { create(:topic) }
    let(:post_record) { create(:post, topic: topic) }
    let(:likes) { [ { id: 1, username: 'alice' } ] }
    let(:dislikes) { [ { id: 2, username: 'bob' } ] }
    let(:like_payload_builder) { instance_double(Reactions::UsersByKindPayloadBuilder, call: likes) }
    let(:dislike_payload_builder) { instance_double(Reactions::UsersByKindPayloadBuilder, call: dislikes) }

    before do
      allow(Post).to receive(:find_by!)
        .with(id: post_record.id, topic_id: topic.id)
        .and_return(post_record)
      allow(Reactions::UsersByKindPayloadBuilder).to receive(:new)
        .with(reactable: post_record, kind: 'like')
        .and_return(like_payload_builder)
      allow(Reactions::UsersByKindPayloadBuilder).to receive(:new)
        .with(reactable: post_record, kind: 'dislike')
        .and_return(dislike_payload_builder)
    end

    it 'finds the post with a scoped lookup' do
      call_builder

      expect(Post).to have_received(:find_by!).with(
        id: post_record.id,
        topic_id: topic.id
      )
    end

    it 'calls the users payload builder for likes' do
      call_builder

      expect(Reactions::UsersByKindPayloadBuilder).to have_received(:new).with(
        reactable: post_record,
        kind: 'like'
      )
      expect(like_payload_builder).to have_received(:call)
    end

    it 'calls the users payload builder for dislikes' do
      call_builder

      expect(Reactions::UsersByKindPayloadBuilder).to have_received(:new).with(
        reactable: post_record,
        kind: 'dislike'
      )
      expect(dislike_payload_builder).to have_received(:call)
    end

    it 'returns likes and dislikes payload' do
      expect(call_builder).to eq(likes: likes, dislikes: dislikes)
    end
  end
end
