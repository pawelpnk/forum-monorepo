RSpec.describe Posts::Reactions::UpdateService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        user: user,
        topic_id: topic.id,
        post_id: post_record.id,
        kind: kind
      ).call
    end

    let(:author) { create(:user) }
    let(:user) { create(:user) }
    let(:topic) { create(:topic) }
    let(:post_record) { create(:post, topic: topic, user: author) }
    let(:kind) { 'like' }
    let(:toggle_service) { instance_double(Reactions::ToggleService, call: true) }

    before do
      allow(Post).to receive(:find_by!)
        .with(id: post_record.id, topic_id: topic.id)
        .and_return(post_record)
      allow(Reactions::ToggleService).to receive(:new).and_return(toggle_service)
    end

    it 'finds the post with a scoped lookup' do
      call_service

      expect(Post).to have_received(:find_by!).with(
        id: post_record.id,
        topic_id: topic.id
      )
    end

    context 'when the post cannot be reacted to by the user' do
      let(:user) { author }

      it 'raises a forbidden error' do
        expect { call_service }.to raise_error(ForbiddenError, 'You cannot react to your own post')
      end
    end

    it 'calls the reaction toggle service' do
      call_service

      expect(Reactions::ToggleService).to have_received(:new).with(
        user: user,
        reactable: post_record,
        kind: kind
      )
      expect(toggle_service).to have_received(:call)
    end

    it 'returns the post' do
      expect(call_service).to eq(post_record)
    end

    it 'does not reload the post' do
      allow(post_record).to receive(:reload).and_call_original

      call_service

      expect(post_record).not_to have_received(:reload)
    end
  end
end
