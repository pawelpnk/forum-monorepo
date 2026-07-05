RSpec.describe Notifications::ContentReportNotifierService do
  describe '#call' do
    subject(:notify_admins) { service.call }

    let(:service) { described_class.new(report: report, actor: reporter) }
    let(:reporter) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:second_admin) { create(:user, :admin) }
    let(:member) { create(:user) }
    let(:reportable) { create(:post) }
    let(:report) { create(:content_report, reporter: reporter, reportable: reportable) }
    let(:content_report_metadata) do
      {
        'report_id' => report.id,
        'reportable_type' => report.reportable_type,
        'reportable_id' => report.reportable_id,
        'target_type' => 'admin_report'
      }
    end

    before do
      allow(Notifications::Publisher).to receive(:publish_created)
    end

    it 'creates a content report notification for each admin' do
      admin
      second_admin
      expected_admin_count = User.admin.count

      expect { notify_admins }.to change(Notification.content_report, :count).by(expected_admin_count)
      expect(Notification.content_report.where(recipient: admin)).to exist
      expect(Notification.content_report.where(recipient: second_admin)).to exist
    end

    it 'does not notify non-admin users' do
      admin
      member

      notify_admins

      expect(Notification.content_report.where(recipient: member)).not_to exist
    end

    it 'sets reporter as actor and report as notifiable' do
      admin

      notify_admins

      notification = Notification.content_report.find_by!(recipient: admin)

      expect(notification.actor).to eq(reporter)
      expect(notification.notifiable).to eq(report)
    end

    it 'keeps content report metadata shape' do
      admin

      notify_admins

      notification = Notification.content_report.find_by!(recipient: admin)

      expect(notification.metadata).to include(content_report_metadata)
    end

    it 'publishes each created notification' do
      admin
      second_admin

      notify_admins

      Notification.content_report.where(notifiable: report).find_each do |notification|
        expect(Notifications::Publisher).to have_received(:publish_created).with(notification)
      end
    end
  end
end
