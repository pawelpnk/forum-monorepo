RSpec.describe Topics::DestroyService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        category: category,
        user: user,
        id: id
      ).call
    end

    let(:category) { create(:category) }
    let(:other_category) { create(:category) }
    let(:user) { create(:user, :admin) }
    let(:topic) { create(:topic, category: category) }
    let(:id) { topic.id }

    it 'finds the topic within the category' do
      service = described_class.new(category: other_category, user: user, id: id)

      expect { service.call }.to raise_error(ActiveRecord::RecordNotFound)
      expect(Topic.exists?(topic.id)).to be(true)
    end

    context 'when user is not an admin' do
      let(:user) { create(:user) }

      it 'raises a forbidden error' do
        expect { call_service }.to raise_error(ForbiddenError, 'You cannot delete this topic')
      end
    end

    context 'when user is an admin' do
      it 'destroys the topic' do
        topic

        expect { call_service }.to change(Topic, :count).by(-1)
      end
    end
  end
end
