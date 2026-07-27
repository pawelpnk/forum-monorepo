RSpec.describe Categories::CreateService do
  describe '#call' do
    subject(:create_category) { described_class.new(attributes: attributes).call }

    let(:attributes) { { name: 'Announcements' } }

    it 'creates category with attributes' do
      expect do
        create_category
      end.to change(Category, :count).by(1)

      expect(Category.last.name).to eq('Announcements')
    end

    it 'returns created category' do
      category = create_category

      expect(category).to eq(Category.last)
      expect(category.name).to eq('Announcements')
    end

    it 'propagates validation errors' do
      invalid_attributes = { name: '' }

      expect do
        described_class.new(attributes: invalid_attributes).call
      end.to raise_error(ActiveRecord::RecordInvalid)
    end
  end
end
