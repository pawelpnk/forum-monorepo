RSpec.describe Messages::PaginationMetadataBuilder do
  describe '#call' do
    subject(:result) { builder.call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
    let(:first_message) { create(:message, conversation: conversation, user: user) }
    let(:second_message) { create(:message, conversation: conversation, user: user) }
    let(:messages) { [ first_message, second_message ] }
    let(:builder) { described_class.new(conversation: conversation, messages: messages) }

    context 'with messages' do
      it 'returns first message id as next_before_id' do
        expect(result[:next_before_id]).to eq(first_message.id)
      end
    end

    context 'with empty messages' do
      let(:messages) { [] }

      it 'returns nil next_before_id' do
        expect(result[:next_before_id]).to be_nil
      end

      it 'returns has_more false' do
        expect(result[:has_more]).to be(false)
      end
    end

    context 'when older messages exist' do
      let(:older_message) { create(:message, conversation: conversation, user: user) }
      let(:first_message) do
        older_message
        create(:message, conversation: conversation, user: user)
      end

      it 'returns has_more true' do
        expect(result[:has_more]).to be(true)
      end
    end

    context 'when no older messages exist' do
      it 'returns has_more false' do
        expect(result[:has_more]).to be(false)
      end
    end
  end
end
