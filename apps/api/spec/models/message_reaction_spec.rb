RSpec.describe MessageReaction, type: :model do
  let(:conversation) { create(:conversation) }
  let(:message) { create(:message, conversation: conversation, user: message_author) }
  let(:message_author) { conversation.users.first }
  let(:member) { conversation.users.second }
  let(:non_member) { create(:user) }

  describe 'kind' do
    let(:reaction) { build(:message_reaction, message: message, user: member, kind: 'heart') }

    it 'supports heart kind' do
      expect(reaction).to be_heart
    end
  end

  describe 'validations' do
    context 'with a duplicate heart by the same user' do
      let(:existing_reaction) { create(:message_reaction, message: message, user: member, kind: 'heart') }
      let(:duplicate_reaction) { build(:message_reaction, message: message, user: member, kind: 'heart') }

      it 'allows one heart per user per message' do
        existing_reaction

        expect(duplicate_reaction).not_to be_valid
      end
    end

    context 'when reactor is not a conversation member' do
      let(:reaction) { build(:message_reaction, message: message, user: non_member, kind: 'heart') }

      it 'requires reactor to be a conversation member' do
        expect(reaction).not_to be_valid
        expect(reaction.errors[:user]).to include('must be a member of the conversation')
      end
    end

    context 'with an unsupported kind' do
      it 'allows only heart reactions' do
        expect(described_class.kinds.keys).to eq([ 'heart' ])
      end
    end
  end
end
