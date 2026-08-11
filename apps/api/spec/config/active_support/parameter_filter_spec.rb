RSpec.describe ActiveSupport::ParameterFilter do
  subject(:filtered) { described_class.new(filters).filter(params) }

  let(:filters) { Rails.application.config.filter_parameters }
  let(:filtered_value) { '[FILTERED]' }
  let(:params) do
    {
      password: 'secret-password',
      email: 'person@example.com',
      authorization: 'Bearer access-token',
      cookie: 'refresh_token=session-token',
      set_cookie: 'refresh_token=session-token',
      code: '123456',
      body: 'private message body',
      body_text: 'demo email text',
      body_html: '<p>demo email html</p>',
      file: 'document.pdf',
      files: [ 'document.pdf' ],
      image: 'face.png',
      images: [ 'face.png' ],
      public_slug: 'kept'
    }
  end
  let(:expected_filtered_params) do
    {
      password: filtered_value,
      email: filtered_value,
      authorization: filtered_value,
      cookie: filtered_value,
      set_cookie: filtered_value,
      code: filtered_value
    }
  end
  let(:expected_content_params) do
    {
      body: 'private message body',
      body_text: 'demo email text',
      body_html: '<p>demo email html</p>',
      file: 'document.pdf',
      files: [ 'document.pdf' ],
      image: 'face.png',
      images: [ 'face.png' ],
      public_slug: 'kept'
    }
  end

  it 'filters credentials and authentication data' do
    expect(filtered).to include(expected_filtered_params)
  end

  it 'does not globally classify ordinary content fields as secrets' do
    expect(filtered).to include(expected_content_params)
  end
end
