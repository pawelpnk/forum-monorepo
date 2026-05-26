RSpec.describe 'Reports', type: :request do
  describe 'POST /reports' do
    subject(:perform_request) do
      post '/reports',
           params: request_params,
           headers: headers
    end

    let(:reporter) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:post_record) { create(:post) }
    let(:headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: reporter).call}" } }
    let(:request_params) do
      {
        report: {
          reportable_type: 'Post',
          reportable_id: post_record.id,
          reason: 'Spam'
        }
      }
    end

    before do
      allow(Notifications::Publisher).to receive(:publish_created)
    end

    context 'without authentication' do
      let(:headers) { {} }

      it 'requires sign in' do
        perform_request

        expect(response).to have_http_status(:unauthorized)
      end
    end

    context 'when authenticated' do
      it 'creates report' do
        admin

        expect { perform_request }.to change(ContentReport, :count).by(1)
        expect(response).to have_http_status(:created)
      end

      it 'returns report payload' do
        admin

        perform_request

        report_payload = response_json['report']
        expect(response).to have_http_status(:created)
        expect(report_payload.values_at('status', 'reportable_type', 'reportable_id', 'reason'))
          .to eq([ 'pending', 'Post', post_record.id, 'Spam' ])
      end

      it 'does not expose emails' do
        admin

        perform_request

        expect(response.body).not_to include(reporter.email)
      end
    end

    context 'when reporting own content' do
      let(:post_record) { create(:post, user: reporter) }

      it 'returns forbidden' do
        perform_request

        expect(response).to have_http_status(:forbidden)
        expect(response_json['error']).to include('message' => 'You cannot report your own content')
      end
    end

    context 'with duplicate report' do
      let(:existing_report) { create(:content_report, reporter: reporter, reportable: post_record) }

      it 'returns validation error without creating another report' do
        existing_report

        expect { perform_request }.not_to change(ContentReport, :count)

        expect(response).to have_http_status(:unprocessable_entity)
        expect(response_json['error']).to include(
          'code' => 'validation_error',
          'message' => 'You have already reported this content'
        )
      end
    end
  end
end
