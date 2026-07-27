RSpec.describe Categories::UpdateService do
  describe '#call' do
    subject(:update_category) { described_class.new(id: category.id, attributes: attributes).call }

    let(:category) { create(:category, name: 'Old name') }
    let(:attributes) { { name: 'New name' } }

    it 'finds category by id' do
      allow(Category).to receive(:find).and_call_original

      update_category

      expect(Category).to have_received(:find).with(category.id)
    end

    it 'updates category with attributes' do
      update_category

      expect(category.reload.name).to eq('New name')
    end

    it 'returns updated category' do
      result = update_category

      expect(result).to eq(category)
      expect(result.name).to eq('New name')
    end

    it 'raises ActiveRecord::RecordNotFound for missing id' do
      expect do
        described_class.new(id: 'missing', attributes: attributes).call
      end.to raise_error(ActiveRecord::RecordNotFound)
    end

    it 'propagates validation errors' do
      expect do
        described_class.new(id: category.id, attributes: { name: '' }).call
      end.to raise_error(ActiveRecord::RecordInvalid)
    end
  end
end
