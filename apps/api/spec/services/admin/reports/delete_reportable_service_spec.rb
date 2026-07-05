RSpec.describe Admin::Reports::DeleteReportableService do
  subject(:call_service) { service.call }

  let(:admin) { create(:user, :admin) }
  let(:reportable) { create(:lounge_reply) }
  let(:report) { create(:content_report, reportable: reportable) }
  let(:resolution_note) { 'Removed' }
  let(:service) do
    described_class.new(
      admin: admin,
      report_id: report.id,
      resolution_note: resolution_note
    )
  end

  it 'deletes the reportable' do
    report

    expect { call_service }.to change(LoungeReply, :count).by(-1)
  end

  it 'marks the report reviewed' do
    call_service

    expect(report.reload).to have_attributes(
      status: 'reviewed',
      reviewed_by: admin,
      resolution_note: 'Removed'
    )
    expect(report.reviewed_at).to be_present
  end

  context 'when resolution note is blank' do
    let(:resolution_note) { ' ' }

    it 'uses the default resolution note' do
      call_service

      expect(report.reload.resolution_note).to eq(described_class::DEFAULT_RESOLUTION_NOTE)
    end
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

  context 'when marking the report reviewed fails after destroying the reportable' do
    before do
      report
      allow(ContentReport).to receive(:find).with(report.id).and_return(report)
      allow(report).to receive(:update!).and_raise(ActiveRecord::RecordInvalid.new(report))
    end

    it 'rolls back the reportable destroy' do
      expect { call_service }.to raise_error(ActiveRecord::RecordInvalid)

      expect(LoungeReply.exists?(reportable.id)).to be(true)
      expect(report.reload).to be_pending
    end
  end
end
