RSpec.describe Posts::DestroyService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        user: user,
        topic_id: topic.id,
        id: post_id
      ).call
    end

    let(:user) { create(:user, :admin) }
    let(:topic) { create(:topic) }
    let(:post_record) { create(:post, topic: topic) }
    let(:post_id) { post_record.id }

    it 'destroys the post' do
      post_record

      expect { call_service }.to change(Post, :count).by(-1)
    end

    context 'when the post does not exist in the topic' do
      let(:other_topic) { create(:topic) }
      let(:post_record) { create(:post, topic: other_topic) }

      it 'raises record not found' do
        expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end

    context 'when the user is not an admin' do
      let(:user) { create(:user) }

      it 'raises a forbidden error' do
        expect { call_service }.to raise_error(ForbiddenError, 'You cannot delete this post')
      end

      it 'does not look up the post' do
        allow(Post).to receive(:find_by!).and_call_original

        expect { call_service }.to raise_error(ForbiddenError)
        expect(Post).not_to have_received(:find_by!)
      end
    end
  end
end
