RSpec.describe Posts::DestroyService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        user: user,
        topic_id: topic.id,
        id: post_record.id
      ).call
    end

    let(:user) { create(:user, :admin) }
    let(:topic) { create(:topic) }
    let(:post_record) { create(:post, topic: topic) }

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

    context 'when the user is not an admin' do
      let(:user) { create(:user) }

      it 'raises a forbidden error' do
        expect { call_service }.to raise_error(ForbiddenError, 'You cannot delete this post')
      end
    end

    it 'destroys the post' do
      post_record

      expect { call_service }.to change(Post, :count).by(-1)
    end
  end
end
