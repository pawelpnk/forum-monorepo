RSpec.describe ContentReportBlueprint do
  describe '.render_as_hash' do
    subject(:result) do
      described_class.render_as_hash(
        report,
        view: :admin
      ).deep_symbolize_keys
    end

    let(:reporter) { instance_double(User) }
    let(:reviewed_by) do
      instance_double(
        User,
        id: 20,
        username: 'moderator',
        role: 'admin',
        online?: true
      )
    end

    let(:reportable_payload) do
      {
        type: 'post',
        id: 123
      }
    end

    let(:reporter_payload) do
      {
        id: 10,
        username: 'reporter',
        role: 'member'
      }
    end

    let(:created_at) { Time.zone.parse('2026-06-08 12:00:00') }
    let(:reviewed_at) { Time.zone.parse('2026-06-08 13:00:00') }

    let(:report) do
      instance_double(
        ContentReport,
        id: 1,
        status: 'resolved',
        reportable_type: 'Post',
        reportable_id: 123,
        reason: 'Spam',
        created_at: created_at,
        reviewed_at: reviewed_at,
        resolution_note: 'Removed',
        reporter: reporter,
        reviewed_by: reviewed_by
      )
    end

    let(:expected_keys) do
      %i[
        id status reportable_type reportable_id reason created_at
        reviewed_at resolution_note reporter reviewed_by reportable
      ]
    end

    before do
      allow(Users::IdentityPayloadBuilder)
        .to receive(:new)
        .with(user: reporter, include_avatar: false)
        .and_return(
          instance_double(
            Users::IdentityPayloadBuilder,
            call: reporter_payload
          )
        )

      allow(Reports::ReportablePayloadBuilder)
        .to receive(:new)
        .with(report: report)
        .and_return(
          instance_double(
            Reports::ReportablePayloadBuilder,
            call: reportable_payload
          )
        )
    end

    it 'keeps the admin payload shape unchanged' do
      expect(result.keys).to match_array(expected_keys)
    end

    it 'renders base fields' do # rubocop:disable RSpec/ExampleLength
      expect(result).to include(
        id: 1,
        status: 'resolved',
        reportable_type: 'Post',
        reportable_id: 123,
        reason: 'Spam',
        created_at: created_at
      )
    end

    it 'renders reporter payload' do
      expect(result[:reporter]).to eq(reporter_payload)
    end

    it 'renders reviewed by payload' do # rubocop:disable RSpec/ExampleLength
      expect(result[:reviewed_by]).to eq(
        {
          id: 20,
          username: 'moderator',
          role: 'admin',
          online: true
        }
      )
    end

    it 'renders reportable payload' do
      expect(result[:reportable]).to eq(reportable_payload)
    end

    it 'renders review fields' do
      expect(result).to include(
        reviewed_at: reviewed_at,
        resolution_note: 'Removed'
      )
    end

    context 'when report has not been reviewed' do
      let(:reviewed_by) { nil }
      let(:reviewed_at) { nil }

      it 'renders nil reviewed_by' do
        expect(result[:reviewed_by]).to be_nil
      end
    end
  end
end
