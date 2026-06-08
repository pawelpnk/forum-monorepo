RSpec.describe ConversationBlueprint do
  describe '.render_as_hash' do
    let(:current_user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:conversation) { create(:conversation, created_by: current_user, participant_users: [ current_user, other_user ]) }
    let(:last_message) { create(:message, conversation: conversation, user: other_user) }

    before do
      conversation.update!(last_message: last_message)
    end

    it 'renders detail view with last message using the default message payload' do
      payload = described_class.render_as_hash(conversation, current_user: current_user, view: :detail)

      expect(payload[:can_add_members]).to be(false)
      expect(payload[:last_message]).to include(id: last_message.id)
    end
  end
end
