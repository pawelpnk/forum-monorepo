RSpec.describe Conversations::SerializationQuery do
  describe '#call' do
    subject(:result) { described_class.new(id: conversation.id).call }

    let(:sender) { create(:user) }
    let(:recipient) { create(:user) }
    let(:conversation) { create(:conversation, created_by: sender, participant_users: [ sender, recipient ]) }
    let(:last_message) { create(:message, conversation: conversation, user: recipient) }

    before do
      conversation.update!(last_message: last_message)
    end

    it 'preloads conversation associations used by websocket serialization' do
      expect(preloaded_serialization_associations).to all(be_loaded)
    end
  end

  def preloaded_serialization_associations
    [
      result.association(:created_by),
      result.association(:users),
      result.users.first.association(:avatar_attachment),
      result.association(:conversation_memberships),
      result.conversation_memberships.first.association(:user),
      result.association(:last_message),
      result.last_message.association(:user),
      result.last_message.user.association(:avatar_attachment),
      result.last_message.association(:images_attachments)
    ]
  end
end
