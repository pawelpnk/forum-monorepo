RSpec.describe NotificationBlueprint do
  describe '.render_as_hash' do
    subject(:result) { described_class.render_as_hash(notification).deep_symbolize_keys }

    let(:actor) do
      instance_double(
        User,
        id: 10,
        username: 'actor'
      )
    end

    let(:created_at) { Time.zone.parse('2026-06-08 12:00:00') }
    let(:read_at) { Time.zone.parse('2026-06-08 13:00:00') }
    let(:metadata) { { source: 'forum', target_type: 'post' } }

    let(:notification) do
      instance_double(
        Notification,
        id: 1,
        kind: 'mention',
        read_at: read_at,
        created_at: created_at,
        metadata: metadata,
        notifiable_type: 'Post',
        notifiable_id: 2,
        actor: actor
      )
    end

    let(:expected_keys) do
      %i[
        id kind read_at created_at metadata notifiable_type
        notifiable_id actor
      ]
    end

    it 'keeps the notification payload shape unchanged' do
      expect(result.keys).to match_array(expected_keys)
    end

    it 'renders notification attributes' do # rubocop:disable RSpec/ExampleLength
      expect(result).to include(
        id: 1,
        kind: 'mention',
        read_at: read_at,
        created_at: created_at,
        metadata: metadata,
        notifiable_type: 'Post',
        notifiable_id: 2
      )
    end

    it 'renders actor payload' do
      expect(result[:actor]).to eq(
        {
          id: 10,
          username: 'actor'
        }
      )
    end
  end
end
