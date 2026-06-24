RSpec.describe Messages::FindQuery do
  describe '#call' do
    subject(:result) { query.call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:other_conversation_member) { create(:user) }
    let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
    let(:other_conversation) do
      create(:conversation, created_by: user, participant_users: [ user, other_conversation_member ])
    end
    let(:message) { create(:message, conversation: conversation, user: user) }
    let(:other_message) { create(:message, conversation: other_conversation, user: user) }
    let(:message_id) { message.id }
    let(:query) { described_class.new(conversation: conversation, id: message_id) }

    context 'when message belongs to conversation' do
      it 'returns message in conversation' do
        expect(result).to eq(message)
      end

      it 'preloads associations used by message serialization' do
        attach_avatar(user)
        attach_image(message)
        create(:message_reaction, message: message, user: other_user)

        expect(preloaded_message_associations(result)).to all(be_loaded)
      end
    end

    context 'when message belongs to another conversation' do
      let(:message_id) { other_message.id }

      it 'raises ActiveRecord::RecordNotFound' do
        expect { result }.to raise_error(ActiveRecord::RecordNotFound)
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
