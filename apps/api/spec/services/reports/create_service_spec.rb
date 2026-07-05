RSpec.describe Reports::CreateService do
  subject(:call_service) { service.call }

  let(:reporter) { create(:user) }
  let(:admin) { create(:user, :admin) }
  let(:member) { create(:user) }
  let(:reportable) { create(:post) }
  let(:attributes) do
    {
      reportable_type: reportable.class.name,
      reportable_id: reportable.id,
      reason: 'Spam'
    }
  end
  let(:service) { described_class.new(reporter: reporter, attributes: attributes) }
  let(:snapshot) { call_service.reload.reportable_snapshot }

  before do
    allow(Notifications::Publisher).to receive(:publish_created)
  end

  it 'creates a pending report' do
    admin

    expect { call_service }.to change(ContentReport, :count).by(1)
  end

  it 'stores report attributes' do
    admin

    expect(call_service).to have_attributes(reporter: reporter, reportable: reportable, status: 'pending', reason: 'Spam')
  end

  it 'delegates admin notifications to content report notifier' do
    admin
    allow(Notifications::ContentReportNotifierService).to receive(:new).and_call_original

    report = call_service

    expect(Notifications::ContentReportNotifierService).to have_received(:new).with(
      report: report,
      actor: reporter
    )
  end

  it 'stores reportable snapshot content' do
    expect(snapshot).to include(
      'type' => 'Post',
      'id' => reportable.id,
      'body' => reportable.body,
      'created_at' => reportable.created_at.iso8601
    )
  end

  it 'stores reportable snapshot author' do
    expect(snapshot['author']).to include(
      'id' => reportable.user.id,
      'username' => reportable.user.username,
      'role' => reportable.user.role
    )
  end

  it 'creates admin notifications only' do
    admin
    member

    expected_admin_count = User.admin.count

    expect { call_service }.to change(Notification.content_report, :count).by(expected_admin_count)
    expect(Notification.content_report.where(recipient: admin)).to exist
    expect(Notification.content_report.where(recipient: member)).not_to exist
  end

  it 'publishes report notification metadata' do
    admin
    call_service

    notification = Notification.content_report.where(recipient: admin).last
    expect(notification.actor).to eq(reporter)
    expect(notification.metadata).to include('target_type' => 'admin_report', 'reportable_type' => 'Post')
    expect(Notifications::Publisher).to have_received(:publish_created).with(notification)
  end

  context 'when reporting own content' do
    let(:reportable) { create(:post, user: reporter) }

    it 'raises forbidden' do
      expect { call_service }.to raise_error(ForbiddenError, 'You cannot report your own content')
    end
  end

  context 'with unsupported content' do
    let(:attributes) do
      {
        reportable_type: 'Topic',
        reportable_id: create(:topic).id,
        reason: 'Spam'
      }
    end

    it 'raises not found' do
      expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
    end
  end

  context 'with missing reportable content' do
    let(:attributes) do
      {
        reportable_type: 'Post',
        reportable_id: 0,
        reason: 'Spam'
      }
    end

    it 'raises not found' do
      expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
    end
  end

  context 'with duplicate report' do
    let(:existing_report) { create(:content_report, reporter: reporter, reportable: reportable) }

    it 'raises duplicate report error without creating another report' do
      existing_report

      expect { call_service }.to raise_error(Reports::DuplicateReportError, 'You have already reported this content')
      expect(ContentReport.where(reporter: reporter, reportable: reportable).count).to eq(1)
    end
  end

  context 'when the database raises duplicate unique index error' do
    let(:unsaved_report) { ContentReport.new }

    before do
      allow(ContentReport).to receive(:new).and_return(unsaved_report)
      allow(unsaved_report).to receive(:save!).and_raise(ActiveRecord::RecordNotUnique.new('duplicate'))
    end

    it 'raises duplicate report error with fallback details' do
      expect { call_service }.to raise_error(Reports::DuplicateReportError) do |error|
        expect(error.details).to eq(
          reporter_id: [ 'Reporter has already reported this content' ]
        )
      end
    end
  end

  context 'when saving raises unrelated record invalid' do
    let(:invalid_report) do
      ContentReport.new.tap do |record|
        record.errors.add(:reason, 'is invalid')
      end
    end
    let(:record_invalid_error) { ActiveRecord::RecordInvalid.new(invalid_report) }

    before do
      allow(ContentReport).to receive(:new).and_return(invalid_report)
      allow(invalid_report).to receive(:save!).and_raise(record_invalid_error)
    end

    it 're-raises the original error' do
      expect { call_service }.to raise_error(ActiveRecord::RecordInvalid) do |error|
        expect(error).to equal(record_invalid_error)
      end
    end
  end
end
