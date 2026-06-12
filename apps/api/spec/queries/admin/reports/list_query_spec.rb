RSpec.describe Admin::Reports::ListQuery do
  describe '#call' do
    subject(:result) { described_class.new(status: status).call.to_a }

    let(:status) { nil }

    context 'without status' do
      let(:pending_report) { create(:content_report) }
      let(:reviewed_report) { create(:content_report, :reviewed) }

      before do
        pending_report
        reviewed_report
      end

      it { expect(result).to include(pending_report) }

      it { expect(result).not_to include(reviewed_report) }
    end

    context 'with reviewed status' do
      let(:status) { 'reviewed' }
      let(:pending_report) { create(:content_report) }
      let(:reviewed_report) { create(:content_report, :reviewed) }

      before do
        pending_report
        reviewed_report
      end

      it { expect(result).to include(reviewed_report) }

      it { expect(result).not_to include(pending_report) }
    end

    context 'with all status' do
      let(:status) { 'all' }
      let(:pending_report) { create(:content_report) }
      let(:reviewed_report) { create(:content_report, :reviewed) }

      before do
        pending_report
        reviewed_report
      end

      it { expect(result).to include(pending_report, reviewed_report) }
    end

    context 'with invalid status' do
      let(:status) { 'archived' }
      let(:pending_report) { create(:content_report) }
      let(:reviewed_report) { create(:content_report, :reviewed) }

      before do
        pending_report
        reviewed_report
      end

      it { expect(result).to include(pending_report) }

      it { expect(result).not_to include(reviewed_report) }
    end

    context 'with pending reports created at different times' do
      let(:older_report) { create(:content_report, created_at: 2.hours.ago) }
      let(:newer_report) { create(:content_report, created_at: 1.hour.ago) }
      let(:report_ids) { result.map(&:id) & [ newer_report.id, older_report.id ] }

      before do
        older_report
        newer_report
      end

      it { expect(report_ids).to eq([ newer_report.id, older_report.id ]) }
    end

    context 'with pending reports created at the same time' do
      let(:timestamp) { Time.current }
      let(:first_report) { create(:content_report, created_at: timestamp) }
      let(:second_report) { create(:content_report, created_at: timestamp) }
      let(:report_ids) { result.map(&:id) & [ second_report.id, first_report.id ] }

      before do
        first_report
        second_report
      end

      it { expect(report_ids).to eq([ second_report.id, first_report.id ]) }
    end
  end
end
