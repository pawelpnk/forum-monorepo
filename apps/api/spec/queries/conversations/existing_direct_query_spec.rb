RSpec.describe Conversations::ExistingDirectQuery do
  describe '#call' do
    subject(:result) { query.call }

    let(:current_user) { create(:user) }
    let(:target_user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:query_current_user) { current_user }
    let(:query_target_user) { target_user }
    let(:query) do
      described_class.new(
        current_user: query_current_user,
        target_user: query_target_user
      )
    end

    context 'when a direct conversation exists for the two users' do
      let(:conversation) do
        create(:conversation, created_by: current_user, participant_users: [ current_user, target_user ])
      end

      it 'returns the existing direct conversation' do
        conversation

        expect(result).to eq(conversation)
      end
    end

    context 'when no direct conversation exists' do
      it 'returns nil' do
        expect(result).to be_nil
      end
    end

    context 'when a room conversation exists for the two users' do
      let(:room_conversation) do
        create(:conversation, :room, created_by: current_user, participant_users: [ current_user, target_user ])
      end

      it 'does not return the room conversation' do
        room_conversation

        expect(result).to be_nil
      end
    end

    context 'when a direct conversation has only one matching user' do
      let(:other_conversation) do
        create(:conversation, created_by: current_user, participant_users: [ current_user, other_user ])
      end

      it 'does not return that conversation' do
        other_conversation

        expect(result).to be_nil
      end
    end

    context 'when users are passed in the opposite order' do
      let(:conversation) do
        create(:conversation, created_by: current_user, participant_users: [ current_user, target_user ])
      end
      let(:query_current_user) { target_user }
      let(:query_target_user) { current_user }

      it 'returns the existing direct conversation' do
        conversation

        expect(result).to eq(conversation)
      end
    end
  end
end
