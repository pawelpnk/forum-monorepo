RSpec.describe Conversations::ListQuery do
  describe '#call' do
    subject(:result) { query.call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:non_member) { create(:user) }
    let(:unrelated_member) { create(:user) }
    let(:query) { described_class.new(user: user) }
    let(:old_conversation) do
      create(:conversation, created_by: user, participant_users: [ user, other_user ], updated_at: 2.days.ago)
    end
    let(:new_conversation) do
      create(:conversation, created_by: other_user, participant_users: [ user, other_user ], updated_at: 1.day.ago)
    end
    let(:unrelated_conversation) do
      create(:conversation, created_by: non_member, participant_users: [ non_member, unrelated_member ])
    end
    let(:last_message) { create(:message, conversation: new_conversation, user: other_user) }

    context 'with conversations for multiple users' do
      it 'returns only conversations belonging to the user' do
        old_conversation
        new_conversation
        unrelated_conversation

        expect(result).to include(new_conversation, old_conversation)
        expect(result).not_to include(unrelated_conversation)
      end

      it 'does not return conversations where user is not a member' do
        unrelated_conversation
        new_conversation

        expect(result).not_to include(have_attributes(id: unrelated_conversation.id))
      end

      it 'orders by updated_at desc' do
        old_conversation
        new_conversation

        expect(result).to eq([ new_conversation, old_conversation ])
      end

      it 'preloads conversation associations used by index serialization' do
        old_conversation
        new_conversation.update!(last_message: last_message)

        conversation = result.to_a.first
        expect(conversation.association(:created_by)).to be_loaded
        expect(conversation.association(:users)).to be_loaded
        expect(conversation.association(:conversation_memberships)).to be_loaded
        expect(conversation.association(:last_message)).to be_loaded
      end

      it 'preloads nested last message associations used by index serialization' do
        new_conversation.update!(last_message: last_message)

        conversation = result.to_a.first
        expect(conversation.last_message.association(:user)).to be_loaded
        expect(conversation.last_message.association(:images_attachments)).to be_loaded
        expect(conversation.conversation_memberships.first.association(:user)).to be_loaded
      end
    end
  end
end
