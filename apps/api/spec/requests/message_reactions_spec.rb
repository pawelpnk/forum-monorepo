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
end
