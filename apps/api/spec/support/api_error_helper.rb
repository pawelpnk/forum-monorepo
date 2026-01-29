module ApiErrorHelper
  def expect_api_error(code:, status:)
    expect(response).to have_http_status(status)
    expect(response_json).to include('error')
    expect(response_json['error']).to include('code', 'message', 'details')
    expect(response_json['error']['code']).to eq(code)
  end
end
