RSpec.describe MessageBlueprint do
  describe '.render_as_hash' do
    subject(:result) { described_class.render_as_hash(target_message, current_user: author).deep_symbolize_keys }

    let(:author) { create(:user, username: 'author') }
    let(:reader) { create(:user, username: 'reader') }
    let(:unread_member) { create(:user, username: 'unread_member') }
    let(:participants) { [ author, reader, unread_member ] }
    let(:conversation) { create(:conversation, :room, created_by: author, participant_users: participants) }
    let(:target_message) { create(:message, conversation: conversation, user: author, body: 'Target message') }
    let(:reader_membership) { conversation.conversation_memberships.find_by!(user: reader) }
    let(:author_payload) { { id: author.id, username: 'author' } }
    let(:reader_payload) { { id: reader.id, username: 'reader' } }
    let(:unread_payload) { { id: unread_member.id, username: 'unread_member' } }
    let(:expected_keys) do
      %i[
        id conversation_id body created_at author mine heart_count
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
  end
end
