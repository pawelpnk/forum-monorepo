RSpec.describe CategoryBlueprint do
  describe '.render_as_hash' do
    subject(:result) { described_class.render_as_hash(category).deep_symbolize_keys }

    let(:category) do
      instance_double(
        Category,
        id: 1,
        name: 'General'
      )
    end

    it 'keeps the category payload shape unchanged' do
      expect(result.keys).to contain_exactly(:id, :name)
    end

    it 'renders category attributes' do
      expect(result).to eq(
        id: 1,
        name: 'General'
      )
    end
  end
end
