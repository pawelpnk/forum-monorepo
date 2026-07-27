RSpec.describe Categories::DestroyService do
  describe '#call' do
    subject(:destroy_category) { described_class.new(id: category.id).call }

    let(:category) { create(:category) }

    it 'finds category by id' do
      allow(Category).to receive(:find).and_call_original

      destroy_category

      expect(Category).to have_received(:find).with(category.id)
    end

    it 'destroys category' do
      category

      expect do
        destroy_category
      end.to change(Category, :count).by(-1)
    end

    it 'raises ActiveRecord::RecordNotFound for missing id' do
      expect do
        described_class.new(id: 'missing').call
      end.to raise_error(ActiveRecord::RecordNotFound)
    end
  end
end
