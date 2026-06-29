RSpec.describe Conversations::LastMessageHeartCountsQuery do
  describe '#call' do
    subject(:result) { described_class.new(message_ids: message_ids).call }

    let(:author) { create(:user) }
    let(:reactor) { create(:user) }
    let(:other_reactor) { create(:user) }
    let(:conversation) do
      create(:conversation, :room, created_by: author, participant_users: [ author, reactor, other_reactor ])
    end
    let(:message) { create(:message, conversation: conversation, user: author) }
    let(:other_message) { create(:message, conversation: conversation, user: author) }
    let(:message_ids) { [ message.id, other_message.id ] }

    before do
      next if message_ids.empty?

      create(:message_reaction, :heart, message: message, user: reactor)
      create(:message_reaction, :heart, message: message, user: other_reactor)
      create(:message_reaction, :heart, message: other_message, user: reactor)
    end

    it 'returns heart counts grouped by message id' do
      expect(result).to eq(
        message.id => 2,
        other_message.id => 1
      )
    end

    context 'without message ids' do
      let(:message_ids) { [] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end
  end
end
