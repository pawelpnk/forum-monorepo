RSpec.describe Conversations::CurrentUserHeartedMessageIdsQuery do
  describe '#call' do
    subject(:result) do
      described_class.new(
        message_ids: message_ids,
        current_user: current_user
      ).call
    end

    let(:current_user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:conversation) { create(:conversation, :room, created_by: other_user, participant_users: participants) }
    let(:participants) { [ current_user, other_user ].compact }
    let(:hearted_message) { create(:message, conversation: conversation, user: other_user) }
    let(:unhearted_message) { create(:message, conversation: conversation, user: other_user) }
    let(:other_hearted_message) { create(:message, conversation: conversation, user: current_user || other_user) }
    let(:message_ids) { [ hearted_message.id, unhearted_message.id, other_hearted_message.id ] }

    before do
      next if current_user.blank? || message_ids.empty?

      create(:message_reaction, :heart, message: hearted_message, user: current_user)
      create(:message_reaction, :heart, message: other_hearted_message, user: other_user)
    end

    it 'returns true by message id only for messages hearted by current user' do
      expect(result).to eq(hearted_message.id => true)
    end

    context 'without current user' do
      let(:current_user) { nil }
      let(:message_ids) { [ 1 ] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end

    context 'without message ids' do
      let(:message_ids) { [] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end
  end
end
