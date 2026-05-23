RSpec.describe Messages::HeartReactionUsersQuery do
  describe '#call' do
    subject(:result) { query.call }

    let(:author) { create(:user, username: 'author') }
    let(:reactor) { create(:user, username: 'reactor', email: 'reactor@example.com') }
    let(:non_reactor) { create(:user, username: 'non_reactor') }
    let(:conversation) do
      create(:conversation, :room, created_by: author, participant_users: [ author, reactor, non_reactor ])
    end
    let(:message) { create(:message, conversation: conversation, user: author) }
    let(:heart_reaction) { create(:message_reaction, message: message, user: reactor, kind: 'heart') }
    let(:association) { message.message_reactions }
    let(:query) { described_class.new(message: message) }
    let(:expected_payload) do
      [
        {
          id: reactor.id,
          username: 'reactor'
        }
      ]
    end

    it 'returns only users who hearted message' do
      heart_reaction

      expect(result).to eq(expected_payload)
    end

    it 'uses the heart reaction scope' do
      heart_reaction
      allow(message).to receive(:message_reactions).and_return(association)
      allow(association).to receive(:heart).and_call_original

      result

      expect(association).to have_received(:heart)
    end

    it 'does not expose email' do
      heart_reaction

      expect(result).to all(include(:id, :username))
      expect(result.any? { |payload| payload.key?(:email) }).to be(false)
      expect(result.flat_map(&:values)).not_to include('reactor@example.com')
    end
  end
end
