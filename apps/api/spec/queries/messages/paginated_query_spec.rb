RSpec.describe Messages::PaginatedQuery do
  describe '#call' do
    subject(:result) { query.call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
    let(:messages) { create_list(:message, message_count, conversation: conversation, user: user) }
    let(:reaction) { create(:message_reaction, message: messages.first, user: other_user) }
    let(:message_count) { 3 }
    let(:before_id) { nil }
    let(:limit) { nil }
    let(:query) do
      described_class.new(
        conversation: conversation,
        before_id: before_id,
        limit: limit
      )
    end

    context 'without before_id' do
      it 'returns latest messages oldest-first' do
        messages

        expect(result).to eq(messages)
      end

      it 'returns an array of messages only' do
        messages

        expect(result).to all(be_a(Message))
        expect(result).not_to be_a(Hash)
      end
    end

    context 'with more messages than the default limit' do
      let(:message_count) { 25 }

      it 'respects default limit 20' do
        messages

        expect(result).to eq(messages.last(20))
      end
    end

    context 'with a limit above the max' do
      let(:message_count) { 60 }
      let(:limit) { 75 }

      it 'caps limit at 50' do
        messages

        expect(result).to eq(messages.last(50))
      end
    end

    context 'with before_id' do
      let(:message_count) { 25 }
      let(:before_id) { messages[10].id }
      let(:limit) { 5 }

      it 'respects before_id' do
        messages

        expect(result).to eq(messages[5..9])
      end
    end

    context 'with message reactions' do
      it 'preloads needed associations' do
        attach_avatar(user)
        attach_image(messages.first)
        reaction

        returned_message = result.first
        expect(preloaded_message_associations(returned_message)).to all(be_loaded)
      end
    end
  end

  def preloaded_message_associations(message)
    [
      message.association(:user),
      message.user.association(:avatar_attachment),
      message.user.avatar_attachment.association(:blob),
      message.association(:message_reactions),
      message.association(:images_attachments),
      message.images_attachments.first.association(:blob),
      message.association(:conversation),
      message.conversation.association(:conversation_memberships),
      message.conversation.conversation_memberships.first.association(:user)
    ]
  end

  def attach_avatar(user)
    Rails.root.join('spec/fixtures/files/avatar.jpg').open do |file|
      user.avatar.attach(io: file, filename: 'avatar.jpg', content_type: 'image/jpeg')
    end
  end

  def attach_image(message)
    Rails.root.join('spec/fixtures/files/post-image.jpg').open do |file|
      message.images.attach(io: file, filename: 'post-image.jpg', content_type: 'image/jpeg')
    end
  end
end
