RSpec.describe 'Message reactions', type: :request do
  let(:user) { create(:user) }
  let(:other_user) { create(:user) }
  let(:non_member) { create(:user) }
  let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
  let(:message) { create(:message, conversation: conversation, user: user) }
  let(:author_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
  let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: other_user).call}" } }
  let(:non_member_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: non_member).call}" } }
  let(:reaction_params) { { reaction: { kind: 'heart' } } }
  let(:existing_reaction) { create(:message_reaction, message: message, user: other_user, kind: 'heart') }

  describe 'PUT /conversations/:conversation_id/messages/:message_id/reaction' do
    subject(:perform_request) do
      put "/conversations/#{conversation.id}/messages/#{message.id}/reaction",
          params: reaction_params,
          headers: headers
    end

    let(:headers) { auth_headers }

    context 'when requester is a member' do
      it 'calls update service and serializes returned message' do
        updated_message = create(:message, conversation: conversation, user: user)
        stub_message_reaction_update_service(updated_message)

        perform_request

        expect_message_reaction_update_service_with(other_user)
        expect_message_blueprint_with(updated_message, other_user)
        expect_message_response_for(updated_message)
      end

      it 'allows a member to heart a message' do
        expect { perform_request }.to change(MessageReaction, :count).by(1)

        expect(response).to have_http_status(:ok)
        expect(response_json['message']).to include('heart_count' => 1, 'hearted_by_current_user' => true)
      end

      it 'removes a heart on the second click' do
        existing_reaction

        expect { perform_request }.to change(MessageReaction, :count).by(-1)

        expect(response_json['message']).to include('heart_count' => 0, 'hearted_by_current_user' => false)
      end
    end

    context 'when requester is not a member' do
      let(:headers) { non_member_headers }

      it 'does not allow non-members to react' do
        perform_request

        expect(response).to have_http_status(:not_found)
      end
    end

    context 'when requester authored the message' do
      let(:headers) { author_headers }

      it 'does not allow authors to heart their own message' do
        perform_request

        expect(response).to have_http_status(:forbidden)
        expect(response_json['error']['message']).to eq('You cannot react to your own message')
      end
    end
  end

  describe 'GET /conversations/:conversation_id/messages/:message_id/reactions' do
    subject(:perform_request) do
      get "/conversations/#{conversation.id}/messages/#{message.id}/reactions", headers: headers
    end

    let(:headers) { auth_headers }

    context 'when requester is a member' do
      it 'renders index response builder result' do
        stub_message_reactions_index_response_builder

        perform_request

        expect_message_reactions_index_response_builder_with(other_user)
        expect_hearts_response_for(other_user)
      end

      it 'returns users who hearted the message' do
        existing_reaction

        perform_request

        heart = response_json['hearts'].first
        expect(heart['id']).to eq(other_user.id)
        expect(heart['username']).to eq(other_user.username)
        expect(response).to have_http_status(:ok)
      end

      it 'does not expose user email' do
        existing_reaction

        perform_request

        expect(response_json['hearts'].first).not_to have_key('email')
      end
    end

    context 'when requester is not a member' do
      let(:headers) { non_member_headers }

      it 'does not expose reaction details to non-members' do
        perform_request

        expect(response).to have_http_status(:not_found)
      end
    end
  end

  def stub_message_reaction_update_service(updated_message)
    update_service = instance_double(Messages::Reactions::UpdateService, call: updated_message)

    allow(Messages::Reactions::UpdateService).to receive(:new).and_return(update_service)
    allow(MessageBlueprint).to receive(:render_as_hash).and_return(id: updated_message.id)
  end

  def expect_message_reaction_update_service_with(current_user)
    expect(Messages::Reactions::UpdateService).to have_received(:new).with(
      current_user: current_user,
      conversation_id: conversation.id.to_s,
      message_id: message.id.to_s,
      kind: 'heart'
    )
  end

  def expect_message_blueprint_with(message, current_user)
    expect(MessageBlueprint).to have_received(:render_as_hash).with(
      message,
      hash_including(current_user: current_user)
    )
  end

  def expect_message_response_for(message)
    expect(response_json).to eq('message' => { 'id' => message.id })
  end

  def stub_message_reactions_index_response_builder
    payload = { hearts: [ { id: other_user.id, username: other_user.username } ] }
    index_response_builder = instance_double(Messages::Reactions::IndexResponseBuilder, call: payload)

    allow(Messages::Reactions::IndexResponseBuilder).to receive(:new).and_return(index_response_builder)
  end

  def expect_message_reactions_index_response_builder_with(user)
    expect(Messages::Reactions::IndexResponseBuilder).to have_received(:new).with(
      user: user,
      conversation_id: conversation.id.to_s,
      message_id: message.id.to_s
    )
  end

  def expect_hearts_response_for(user)
    expect(response_json).to eq(
      'hearts' => [
        {
          'id' => user.id,
          'username' => user.username
        }
      ]
    )
  end
end
