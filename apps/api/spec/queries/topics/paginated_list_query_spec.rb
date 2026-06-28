RSpec.describe Topics::PaginatedListQuery do
  describe '#call' do
    subject(:result) { described_class.new(category: category, page: page, per_page: per_page).call }

    let(:category) { create(:category) }
    let(:other_category) { create(:category) }
    let(:page) { 1 }
    let(:per_page) { 20 }

    context 'when category has no topics' do
      it 'returns empty records and the unpaginated scope' do
        expect(result[:records]).to be_empty
        expect(result[:pagination_scope]).to eq([])
      end
    end

    context 'with topics from multiple categories' do
      let(:first_topic) { create(:topic, category: category) }
      let(:second_topic) { create(:topic, category: category) }
      let(:other_category_topic) { create(:topic, category: other_category) }

      before do
        first_topic
        second_topic
        other_category_topic
      end

      it 'returns paginated records for the category' do
        expect(result[:records]).to eq([ first_topic, second_topic ])
        expect(result[:records]).not_to include(other_category_topic)
      end

      it 'returns unpaginated ordered scope for pagination metadata' do
        expect(result[:pagination_scope]).to eq([ first_topic, second_topic ])
        expect(result[:pagination_scope]).not_to include(other_category_topic)
      end
    end

    context 'with a later page' do
      let(:page) { 2 }
      let(:per_page) { 2 }
      let(:topics) { create_list(:topic, 3, category: category) }

      before { topics }

      it 'paginates records with offset and limit' do
        expect(result[:records]).to eq([ topics.third ])
      end

      it 'keeps pagination scope unpaginated' do
        expect(result[:pagination_scope]).to eq(topics)
      end
    end

    it 'does not expose scope as a public method' do
      expect(described_class.public_instance_methods(false)).to eq([ :call ])
    end
  end
end
