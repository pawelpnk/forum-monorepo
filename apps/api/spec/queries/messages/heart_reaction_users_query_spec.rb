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

    it 'returns only users who hearted message' do
      heart_reaction

      expect(result).to eq([ reactor ])
    end

    it 'uses the heart reaction scope' do
      heart_reaction
      allow(message).to receive(:message_reactions).and_return(association)
      allow(association).to receive(:heart).and_call_original

      result

      expect(association).to have_received(:heart)
    end

    it 'does not return hashes' do
      heart_reaction

      expect(result).to all(be_a(User))
      expect(result).not_to include(be_a(Hash))
    end

    it 'does not build payload' do
      heart_reaction

      expect(result).not_to include(hash_including(id: reactor.id, username: 'reactor'))
    end

    it 'loads users with reactions' do
      reaction = instance_double(MessageReaction, user: reactor)
      loaded_reactions = [ reaction ]
      heart_scope = instance_double(ActiveRecord::Relation, includes: loaded_reactions)
      reactions = object_double(message.message_reactions, heart: heart_scope)

      allow(message).to receive(:message_reactions).and_return(reactions)

      expect(result).to eq([ reactor ])
      expect(heart_scope).to have_received(:includes).with(:user)
    end
  end
end
