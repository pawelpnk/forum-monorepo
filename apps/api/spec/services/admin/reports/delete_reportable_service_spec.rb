RSpec.describe Admin::Reports::DeleteReportableService do
  subject(:call_service) { service.call }

  let(:admin) { create(:user, :admin) }
  let(:reportable) { create(:lounge_reply) }
  let(:report) { create(:content_report, reportable: reportable) }
  let(:service) do
    described_class.new(
      admin: admin,
      report_id: report.id,
      resolution_note: 'Removed'
    )
  end

  it 'deletes the reportable and marks report reviewed' do
    report

    expect { call_service }.to change(LoungeReply, :count).by(-1)
    expect(report.reload).to have_attributes(
      status: 'reviewed',
      reviewed_by: admin,
      resolution_note: 'Removed'
    )
  end

  context 'when reportable was already deleted' do
    before do
      reportable.destroy!
    end

    it 'marks report reviewed without crashing' do
      expect(call_service).to eq(report)
      expect(report.reload).to be_reviewed
    end
  end
end
