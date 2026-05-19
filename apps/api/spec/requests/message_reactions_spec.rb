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

  describe 'PUT /conversations/:conversation_id/messages/:message_id/reaction' do
    it 'allows a member to heart a message' do
      expect {
        put "/conversations/#{conversation.id}/messages/#{message.id}/reaction",
            params: reaction_params,
            headers: auth_headers
      }.to change(MessageReaction, :count).by(1)

      expect(response).to have_http_status(:ok)
      expect(response_json['message']).to include('heart_count' => 1, 'hearted_by_current_user' => true)
    end

    it 'removes a heart on the second click' do
      create(:message_reaction, message: message, user: other_user, kind: 'heart')

      expect {
        put "/conversations/#{conversation.id}/messages/#{message.id}/reaction",
            params: reaction_params,
            headers: auth_headers
      }.to change(MessageReaction, :count).by(-1)

      expect(response_json['message']).to include('heart_count' => 0, 'hearted_by_current_user' => false)
    end

    it 'does not allow non-members to react' do
      put "/conversations/#{conversation.id}/messages/#{message.id}/reaction",
          params: reaction_params,
          headers: non_member_headers

      expect(response).to have_http_status(:not_found)
    end

    it 'does not allow authors to heart their own message' do
      put "/conversations/#{conversation.id}/messages/#{message.id}/reaction",
          params: reaction_params,
          headers: author_headers

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']['message']).to eq('You cannot react to your own message')
    end
  end

  describe 'GET /conversations/:conversation_id/messages/:message_id/reactions' do
    it 'returns users who hearted the message' do
      create(:message_reaction, message: message, user: other_user, kind: 'heart')

      get "/conversations/#{conversation.id}/messages/#{message.id}/reactions", headers: auth_headers

      heart = response_json['hearts'].first
      expect(heart['id']).to eq(other_user.id)
      expect(heart['username']).to eq(other_user.username)
      expect(response).to have_http_status(:ok)
    end

    it 'does not expose reaction details to non-members' do
      get "/conversations/#{conversation.id}/messages/#{message.id}/reactions", headers: non_member_headers

      expect(response).to have_http_status(:not_found)
    end
  end
end
