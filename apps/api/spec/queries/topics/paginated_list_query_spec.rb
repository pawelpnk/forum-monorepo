RSpec.describe Topics::PaginatedListQuery do
  describe '#call' do
    subject(:result) { described_class.new(category: category, page: page, per_page: per_page).call.to_a }

    let(:category) { create(:category) }
    let(:other_category) { create(:category) }
    let(:page) { 1 }
    let(:per_page) { 20 }

    context 'when category has no topics' do
      it { expect(result).to be_empty }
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

      it { expect(result).to eq([ first_topic, second_topic ]) }

      it { expect(result).not_to include(other_category_topic) }
    end

    context 'with a later page' do
      let(:page) { 2 }
      let(:per_page) { 2 }
      let(:topics) { create_list(:topic, 3, category: category) }

      before { topics }

      it { expect(result).to eq([ topics.third ]) }
    end
  end
end
