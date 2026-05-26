RSpec.describe Admin::Reports::ReviewService do
  subject(:call_service) { service.call }

  let(:admin) { create(:user, :admin) }
  let(:report) { create(:content_report) }
  let(:service) do
    described_class.new(
      admin: admin,
      report_id: report.id,
      resolution_note: 'Not a violation'
    )
  end

  it 'marks report reviewed' do
    expect(call_service).to eq(report)
    expect(report.reload).to have_attributes(
      status: 'reviewed',
      reviewed_by: admin,
      resolution_note: 'Not a violation'
    )
    expect(report.reviewed_at).to be_present
  end

  context 'when report is already reviewed' do
    let(:report) { create(:content_report, :reviewed) }

    it 'raises forbidden' do
      expect { call_service }.to raise_error(ForbiddenError, 'Report has already been reviewed')
    end
  end
end
