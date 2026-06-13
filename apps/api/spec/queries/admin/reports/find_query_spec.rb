RSpec.describe Admin::Reports::FindQuery do
  describe '#call' do
    subject(:result) { described_class.new(id: id).call }

    let(:id) { report.id }
    let(:reportable) { create(:post) }
    let(:report) { create(:content_report, reportable: reportable) }

    context 'when report exists' do
      it { expect(result).to eq(report) }
    end

    context 'with serializer associations' do
      before { result }

      it { expect(result.association(:reporter)).to be_loaded }

      it { expect(result.association(:reportable)).to be_loaded }

      it { expect(result.reportable.association(:user)).to be_loaded }
    end

    context 'when report does not exist' do
      let(:id) { 0 }

      it { expect { result }.to raise_error(ActiveRecord::RecordNotFound) }
    end
  end
end
