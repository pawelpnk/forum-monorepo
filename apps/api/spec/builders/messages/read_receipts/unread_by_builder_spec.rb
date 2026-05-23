RSpec.describe Messages::ReadReceipts::UnreadByBuilder do
  describe '#call' do
    subject(:result) { builder.call }

    let(:author) { create(:user, username: 'author', email: 'author@example.com') }
    let(:reader) { create(:user, username: 'reader', email: 'reader@example.com') }
    let(:unread_member) { create(:user, username: 'unread_member', email: 'unread@example.com') }
    let(:behind_member) { create(:user, username: 'behind_member', email: 'behind@example.com') }
    let(:participants) { [ author, reader, unread_member, behind_member ] }
    let(:conversation) { create(:conversation, :room, created_by: author, participant_users: participants) }
    let(:earlier_message) { create(:message, conversation: conversation, user: author, body: 'Earlier message') }
    let(:target_message) do
      earlier_message
      create(:message, conversation: conversation, user: author, body: 'Target message')
    end
    let(:message_for_builder) { target_message }
    let(:reader_membership) { conversation.conversation_memberships.find_by!(user: reader) }
    let(:behind_membership) { conversation.conversation_memberships.find_by!(user: behind_member) }
    let(:author_payload) { { id: author.id, username: 'author' } }
    let(:reader_payload) { { id: reader.id, username: 'reader' } }
    let(:unread_payload) { { id: unread_member.id, username: 'unread_member' } }
    let(:behind_payload) { { id: behind_member.id, username: 'behind_member' } }
    let(:expected_payload) { [ unread_payload, behind_payload ] }
    let(:emails) { [ 'author@example.com', 'reader@example.com', 'unread@example.com', 'behind@example.com' ] }
    let(:builder) { described_class.new(message: message_for_builder) }

    before do
      reader_membership.update!(last_read_message: target_message)
      behind_membership.update!(last_read_message: earlier_message)
      conversation.association(:conversation_memberships).reset
    end

    it 'does not return the author' do
      expect(result).not_to include(author_payload)
    end

    it 'returns a member with nil last_read_message_id' do
      expect(result).to include(unread_payload)
    end

    it 'returns a member whose last_read_message_id is below the message id' do
      expect(result).to include(behind_payload)
    end

    it 'does not return a member whose last_read_message_id is at least the message id' do
      expect(result).not_to include(reader_payload)
    end

    it 'does not expose email' do
      expect(result).to all(include(:id, :username))
      expect(result.any? { |payload| payload.key?(:email) }).to be(false)
      expect(result.flat_map(&:values)).not_to include(*emails)
    end

    context 'when conversation_memberships association is already loaded' do
      before do
        conversation.conversation_memberships.includes(:user).load
      end

      it 'uses the loaded memberships' do
        expect(result).to match_array(expected_payload)
      end
    end

    context 'when conversation_memberships association is not loaded' do
      let(:message_for_builder) { Message.find(target_message.id) }

      it 'loads memberships with users' do
        expect(result).to match_array(expected_payload)
      end
    end
  end
end
