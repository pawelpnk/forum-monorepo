RSpec.describe 'Admin reports', type: :request do
  let(:admin) { create(:user, :admin) }
  let(:member) { create(:user) }
  let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }
  let(:member_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: member).call}" } }
  let(:report) { create(:content_report, reportable: reportable, reason: 'Spam') }
  let(:reportable) { create(:post) }

  describe 'GET /admin/reports' do
    subject(:perform_request) do
      get '/admin/reports', params: request_params, headers: headers
    end

    let(:headers) { admin_headers }
    let(:request_params) { {} }
    let(:reviewed_report) { create(:content_report, :reviewed) }

    it 'lists pending reports by default' do
      report
      reviewed_report

      perform_request

      expect(response).to have_http_status(:ok)
      matching_ids = response_json['reports'].pluck('id') & [ report.id, reviewed_report.id ]
      expect(matching_ids).to eq([ report.id ])
    end

    it 'returns reportable payload' do
      report

      perform_request

      expect(response_json['reports'].first['reportable']).to include(
        'type' => 'Post',
        'url' => "/topics/#{reportable.topic_id}/posts?page=1#post-#{reportable.id}"
      )
    end

    context 'with reviewed status filter' do
      let(:request_params) { { status: 'reviewed' } }

      it 'lists reviewed reports' do
        report
        reviewed_report

        perform_request

        matching_ids = response_json['reports'].pluck('id') & [ report.id, reviewed_report.id ]
        expect(matching_ids).to eq([ reviewed_report.id ])
      end
    end

    context 'when requester is member' do
      let(:headers) { member_headers }

      it 'returns forbidden' do
        perform_request

        expect(response).to have_http_status(:forbidden)
      end
    end
  end

  describe 'GET /admin/reports/pending_count' do
    subject(:perform_request) do
      get '/admin/reports/pending_count', headers: admin_headers
    end

    let(:reviewed_report_for_count) { create(:content_report, :reviewed) }

    it 'returns pending count' do
      report
      reviewed_report_for_count
      expected_pending_count = ContentReport.pending.count

      perform_request

      expect(response_json).to eq('pending_count' => expected_pending_count)
    end
  end

  describe 'PATCH /admin/reports/:id/review' do
    subject(:perform_request) do
      patch "/admin/reports/#{report.id}/review",
            params: { report: { resolution_note: 'Dismissed' } },
            headers: headers
    end

    let(:headers) { admin_headers }

    it 'marks report reviewed' do
      perform_request

      expect(response).to have_http_status(:ok)
      expect(report.reload).to have_attributes(
        status: 'reviewed',
        reviewed_by: admin,
        resolution_note: 'Dismissed'
      )
    end

    context 'when requester is member' do
      let(:headers) { member_headers }

      it 'returns forbidden' do
        perform_request

        expect(response).to have_http_status(:forbidden)
      end
    end
  end

  describe 'PATCH /admin/reports/:id/delete_reportable' do
    subject(:perform_request) do
      patch "/admin/reports/#{report.id}/delete_reportable",
            params: { report: { resolution_note: 'Removed content' } },
            headers: headers
    end

    let(:headers) { admin_headers }

    it 'deletes content and reviews report' do
      report

      expect { perform_request }.to change(Post, :count).by(-1)

      expect(response).to have_http_status(:ok)
      expect(report.reload).to be_reviewed
      expect(response_json['report']['reportable']).to include('deleted' => true)
    end

    context 'when requester is member' do
      let(:headers) { member_headers }

      it 'returns forbidden' do
        perform_request

        expect(response).to have_http_status(:forbidden)
      end
    end
  end
end
