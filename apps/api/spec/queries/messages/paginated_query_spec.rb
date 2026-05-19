RSpec.describe Messages::PaginatedQuery do
  describe '#call' do
    subject(:result) do
      described_class.new(
        conversation: conversation,
        before_id: before_id,
        limit: limit
      ).call
    end

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
    let(:messages) { create_list(:message, message_count, conversation: conversation, user: user) }
    let(:reaction) { create(:message_reaction, message: messages.first, user: other_user) }
    let(:message_count) { 3 }
    let(:before_id) { nil }
    let(:limit) { nil }

    before do
      messages
    end

    it 'returns latest messages oldest-first' do
      expect(result[:messages]).to eq(messages)
    end

    context 'with more messages than the default limit' do
      let(:message_count) { 25 }

      it 'respects default limit 20' do
        expect(result[:messages]).to eq(messages.last(20))
      end
    end

    context 'with a limit above the max' do
      let(:message_count) { 60 }
      let(:limit) { 75 }

      it 'caps limit at 50' do
        expect(result[:messages]).to eq(messages.last(50))
      end
    end

    context 'with before_id' do
      let(:message_count) { 25 }
      let(:before_id) { messages[10].id }
      let(:limit) { 5 }

      it 'respects before_id' do
        expect(result[:messages]).to eq(messages[5..9])
      end

      it 'returns next_before_id' do
        expect(result[:next_before_id]).to eq(messages[5].id)
      end

      it 'returns has_more true when older messages exist' do
        expect(result[:has_more]).to be(true)
      end
    end

    context 'without older messages' do
      let(:limit) { 5 }

      it 'returns has_more false' do
        expect(result[:has_more]).to be(false)
      end
    end

    context 'with message reactions' do
      before do
        reaction
      end

      it 'preloads needed associations' do
        returned_message = result[:messages].first
        expect(returned_message.association(:user)).to be_loaded
        expect(returned_message.association(:message_reactions)).to be_loaded
        expect(returned_message.association(:conversation)).to be_loaded
        expect(returned_message.conversation.association(:conversation_memberships)).to be_loaded
      end
    end
  end
end
