RSpec.describe Messages::Reactions::IndexResponseBuilder do
  describe '#call' do
    subject(:build_response) do
      described_class.new(
        user: user,
        conversation_id: conversation_id,
        message_id: message_id
      ).call
    end

    let(:user) { create(:user) }
    let(:conversation_id) { '10' }
    let(:message_id) { '20' }
    let(:message) { instance_double(Message) }
    let(:heart_user) { instance_double(User, id: 1, username: 'alice') }
    let(:heart_users) { [ heart_user ] }
    let(:hearts) { [ { id: 1, username: 'alice' } ] }
    let(:find_query) { instance_double(Messages::FindForConversationQuery, call: message) }
    let(:heart_users_query) { instance_double(Messages::HeartReactionUsersQuery, call: heart_users) }

    before do
      allow(Messages::FindForConversationQuery).to receive(:new).and_return(find_query)
      allow(Messages::HeartReactionUsersQuery).to receive(:new).and_return(heart_users_query)
    end

    it 'calls the message finder with user, conversation id, and message id' do
      build_response

      expect(Messages::FindForConversationQuery).to have_received(:new).with(
        user: user,
        conversation_id: conversation_id,
        message_id: message_id
      )
      expect(find_query).to have_received(:call)
    end

    it 'calls the heart reaction users query with found message' do
      build_response

      expect(Messages::HeartReactionUsersQuery).to have_received(:new).with(message: message)
      expect(heart_users_query).to have_received(:call)
    end

    it 'returns hearts payload' do
      expect(build_response).to eq(hearts: hearts)
    end
  end
end
