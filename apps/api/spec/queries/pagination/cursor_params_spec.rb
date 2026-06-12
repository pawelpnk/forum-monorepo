RSpec.describe Pagination::CursorParams do
  describe '#call' do
    subject(:result) { described_class.new(params: params, default_limit: default_limit).call }

    let(:default_limit) { 20 }
    let(:params) { {} }

    context 'without params' do
      it { expect(result).to eq(before_id: nil, limit: 20) }
    end

    context 'with valid params' do
      let(:params) { { before_id: '12', limit: '30' } }

      it { expect(result).to eq(before_id: 12, limit: 30) }
    end

    context 'with invalid params' do
      let(:params) { { before_id: '0', limit: '-1' } }

      it { expect(result).to eq(before_id: nil, limit: 20) }
    end

    context 'with limit above max' do
      let(:params) { { limit: '100' } }

      it { expect(result).to eq(before_id: nil, limit: described_class::MAX_LIMIT) }
    end
  end
end
