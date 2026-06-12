RSpec.describe Pagination::Params do
  describe '#call' do
    subject(:result) { described_class.new(params: params, default_per_page: default_per_page).call }

    let(:default_per_page) { 20 }
    let(:params) { {} }

    context 'without params' do
      it { expect(result).to eq(page: 1, per_page: 20) }
    end

    context 'with valid params' do
      let(:params) { { page: '2', per_page: '30' } }

      it { expect(result).to eq(page: 2, per_page: 30) }
    end

    context 'with invalid params' do
      let(:params) { { page: '0', per_page: '-1' } }

      it { expect(result).to eq(page: 1, per_page: 20) }
    end

    context 'with per_page above max' do
      let(:params) { { page: '3', per_page: '100' } }

      it { expect(result).to eq(page: 3, per_page: described_class::MAX_PER_PAGE) }
    end
  end
end
