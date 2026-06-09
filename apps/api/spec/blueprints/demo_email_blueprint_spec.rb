RSpec.describe DemoEmailBlueprint do
  describe '.render_as_hash' do
    subject(:result) { described_class.render_as_hash(demo_email).deep_symbolize_keys }

    let(:created_at) { Time.zone.parse('2026-06-08 12:00:00') }
    let(:read_at) { Time.zone.parse('2026-06-08 13:00:00') }
    let(:metadata) { { source: 'forum', user_id: 123 } }

    let(:demo_email) do
      instance_double(
        DemoEmail,
        id: 1,
        recipient_email: 'test@example.com',
        subject: 'Welcome',
        body_text: 'Welcome to the forum',
        body_html: '<p>Welcome to the forum</p>',
        kind: 'welcome',
        metadata: metadata,
        read_at: read_at,
        created_at: created_at
      )
    end

    let(:expected_keys) do
      %i[
        id recipient_email subject body_text body_html
        kind metadata read_at created_at
      ]
    end

    it 'keeps the demo email payload shape unchanged' do
      expect(result.keys).to match_array(expected_keys)
    end

    it 'renders demo email attributes' do # rubocop:disable RSpec/ExampleLength
      expect(result).to eq(
        id: 1,
        recipient_email: 'test@example.com',
        subject: 'Welcome',
        body_text: 'Welcome to the forum',
        body_html: '<p>Welcome to the forum</p>',
        kind: 'welcome',
        metadata: metadata,
        read_at: read_at,
        created_at: created_at
      )
    end
  end
end
