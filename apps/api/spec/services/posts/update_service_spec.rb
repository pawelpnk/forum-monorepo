RSpec.describe Posts::UpdateService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        user: user,
        topic_id: topic.id,
        id: post_record.id,
        attributes: attributes
      ).call
    end

    let(:author) { create(:user) }
    let(:user) { author }
    let(:topic) { create(:topic) }
    let(:post_record) { create(:post, topic: topic, user: author, body: 'Original body') }
    let(:attributes) { { body: 'Updated body' } }

    before do
      allow(Post).to receive(:find_by!)
        .with(id: post_record.id, topic_id: topic.id)
        .and_return(post_record)
    end

    it 'finds the post with a scoped lookup' do
      call_service

      expect(Post).to have_received(:find_by!).with(
        id: post_record.id,
        topic_id: topic.id
      )
    end

    context 'when the post cannot be edited by the user' do
      let(:user) { create(:user) }

      it 'raises a forbidden error' do
        expect { call_service }.to raise_error(ForbiddenError, 'You cannot edit this post')
      end
    end

    it 'updates the post with attributes' do
      call_service

      expect(post_record.body).to eq('Updated body')
    end

    it 'returns the post' do
      expect(call_service).to eq(post_record)
    end
  end
end
