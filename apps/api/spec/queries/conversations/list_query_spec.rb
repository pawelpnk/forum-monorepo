RSpec.describe Conversations::ListQuery do
  describe '#call' do
    subject(:result) { described_class.new(user: user).call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:non_member) { create(:user) }
    let(:old_conversation) do
      create(:conversation, created_by: user, participant_users: [ user, other_user ], updated_at: 2.days.ago)
    end
    let(:new_conversation) do
      create(:conversation, created_by: other_user, participant_users: [ user, other_user ], updated_at: 1.day.ago)
    end
    let(:unrelated_conversation) do
      create(:conversation, created_by: non_member, participant_users: [ non_member, create(:user) ])
    end
    let(:last_message) { create(:message, conversation: new_conversation, user: other_user) }

    before do
      old_conversation
      new_conversation.update!(last_message: last_message)
      unrelated_conversation
    end

    it 'returns only conversations belonging to the user' do
      expect(result).to include(new_conversation, old_conversation)
      expect(result).not_to include(unrelated_conversation)
    end

    it 'does not return conversations where user is not a member' do
      expect(result).not_to include(have_attributes(id: unrelated_conversation.id))
    end

    it 'orders by updated_at desc' do
      expect(result).to eq([ new_conversation, old_conversation ])
    end

    it 'preloads created_by, users, and last_message user' do
      conversation = result.to_a.first

      expect(conversation.association(:created_by)).to be_loaded
      expect(conversation.association(:users)).to be_loaded
      expect(conversation.association(:last_message)).to be_loaded
      expect(conversation.last_message.association(:user)).to be_loaded
    end
  end
end
