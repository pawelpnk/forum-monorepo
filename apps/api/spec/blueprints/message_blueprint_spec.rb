RSpec.describe MessageBlueprint do
  describe '.render_as_hash' do
    subject(:result) do
      described_class.render_as_hash(
        target_message,
        current_user: author,
        heart_counts_by_message_id: heart_counts_by_message_id,
        hearted_message_ids_by_current_user: hearted_message_ids_by_current_user,
        read_receipts_by_message_id: read_receipts_by_message_id
      ).deep_symbolize_keys
    end

    let(:author) { create(:user, username: 'author') }
    let(:reader) { create(:user, username: 'reader') }
    let(:unread_member) { create(:user, username: 'unread_member') }
    let(:participants) { [ author, reader, unread_member ] }
    let(:conversation) { create(:conversation, :room, created_by: author, participant_users: participants) }
    let(:target_message) { create(:message, conversation: conversation, user: author, body: 'Target message') }
    let(:reader_membership) { conversation.conversation_memberships.find_by!(user: reader) }
    let(:heart_counts_by_message_id) { nil }
    let(:hearted_message_ids_by_current_user) { nil }
    let(:read_receipts_by_message_id) { nil }
    let(:author_payload) { { id: author.id, username: 'author' } }
    let(:reader_payload) { { id: reader.id, username: 'reader' } }
    let(:unread_payload) { { id: unread_member.id, username: 'unread_member' } }
    let(:expected_keys) do
      %i[
        id conversation_id body created_at author images mine heart_count
        hearted_by_current_user read_by unread_by
      ]
    end

    before do
      reader_membership.update!(last_read_message: target_message)
      conversation.association(:conversation_memberships).reset
    end

    it 'includes read_by' do
      expect(result[:read_by]).to contain_exactly(author_payload, reader_payload)
    end

    it 'includes unread_by' do
      expect(result[:unread_by]).to contain_exactly(unread_payload)
    end

    it 'keeps the message payload shape unchanged' do
      expect(result.keys).to include(*expected_keys)
    end

    context 'with precomputed heart count' do
      let(:heart_counts_by_message_id) { { target_message.id => 9 } }

      it 'uses precomputed heart count' do
        expect(result[:heart_count]).to eq(9)
      end
    end

    context 'with precomputed current user heart state' do
      let(:hearted_message_ids_by_current_user) { { target_message.id => true } }

      it 'uses precomputed current user heart state' do
        expect(result[:hearted_by_current_user]).to be(true)
      end
    end

    context 'with precomputed read receipts' do
      let(:read_receipts_by_message_id) do
        {
          target_message.id => {
            read_by: [ { id: 100, username: 'pre_read' } ],
            unread_by: [ { id: 200, username: 'pre_unread' } ]
          }
        }
      end

      it 'uses precomputed read_by' do
        expect(result[:read_by]).to contain_exactly(
          {
            id: 100,
            username: 'pre_read'
          }
        )
      end

      it 'uses precomputed unread_by' do
        expect(result[:unread_by]).to contain_exactly(
          {
            id: 200,
            username: 'pre_unread'
          }
        )
      end
    end
  end
end
