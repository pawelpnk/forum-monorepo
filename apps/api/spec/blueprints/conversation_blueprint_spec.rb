RSpec.describe ConversationBlueprint do
  describe '.render_as_hash' do
    subject(:result) do
      described_class.render_as_hash(
        conversation,
        current_user: current_user,
        view: view,
        unread_counts_by_conversation_id: unread_counts_by_conversation_id
      ).deep_symbolize_keys
    end

    let(:current_user) { instance_double(User, id: 10) }
    let(:first_user) { instance_double(User, id: 20) }
    let(:second_user) { instance_double(User, id: 30) }
    let(:last_message) { instance_double(Message) }
    let(:updated_at) { Time.zone.parse('2026-06-08 12:00:00') }
    let(:first_user_payload) { { id: 20, username: 'first_user' } }
    let(:second_user_payload) { { id: 30, username: 'second_user' } }
    let(:last_message_payload) { { id: 100, body: 'Last message' } }
    let(:view) { :default }
    let(:unread_counts_by_conversation_id) { { 1 => 4 } }

    let(:conversation) do
      instance_double(
        Conversation,
        id: 1,
        kind: 'direct',
        created_by_id: 10,
        updated_at: updated_at,
        display_title_for: 'Conversation title',
        users: [ second_user, first_user ],
        last_message: last_message,
        can_add_members?: false
      )
    end

    let(:expected_default_keys) do
      %i[
        id kind created_by_id updated_at title participants
        last_message unread_count
      ]
    end

    before do
      allow(Users::IdentityPayloadBuilder)
        .to receive(:new)
        .with(user: first_user)
        .and_return(instance_double(Users::IdentityPayloadBuilder, call: first_user_payload))

      allow(Users::IdentityPayloadBuilder)
        .to receive(:new)
        .with(user: second_user)
        .and_return(instance_double(Users::IdentityPayloadBuilder, call: second_user_payload))

      allow(MessageBlueprint)
        .to receive(:render_as_hash)
        .with(
          last_message,
          hash_including(current_user: current_user)
        )
        .and_return(last_message_payload)
    end

    it 'keeps the default payload shape unchanged' do
      expect(result.keys).to match_array(expected_default_keys)
    end

    it 'renders base fields' do
      expect(result).to include(
        id: 1,
        kind: 'direct',
        created_by_id: 10,
        updated_at: updated_at
      )
    end

    it 'renders title for current user' do
      expect(result[:title]).to eq('Conversation title')
    end

    it 'renders participants ordered by id' do
      expect(result[:participants]).to eq([ first_user_payload, second_user_payload ])
    end

    it 'renders last message payload' do
      expect(result[:last_message]).to eq(last_message_payload)
    end

    it 'uses precomputed unread count' do
      expect(result[:unread_count]).to eq(4)
    end

    context 'with detail view' do
      let(:view) { :detail }

      it 'includes detail permissions' do
        expect(result[:can_add_members]).to be(false)
      end
    end

    context 'without last message' do
      let(:last_message) { nil }

      it 'renders nil last message' do
        expect(result[:last_message]).to be_nil
      end
    end

    context 'without current user and without precomputed unread count' do
      let(:current_user) { nil }
      let(:unread_counts_by_conversation_id) { nil }

      it 'renders zero unread count' do
        expect(result[:unread_count]).to eq(0)
      end
    end
  end
end
