RSpec.describe 'Conversations', type: :request do
  let(:user) { create(:user) }
  let(:other_user) { create(:user) }
  let(:third_user) { create(:user) }
  let(:non_member) { create(:user) }
  let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
  let(:other_auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: other_user).call}" } }
  let(:non_member_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: non_member).call}" } }

  describe 'GET /conversations' do
    it 'requires authentication' do
      get '/conversations'

      expect(response).to have_http_status(:unauthorized)
    end

    it 'lists only current user conversations' do
      conversation = create(:conversation, created_by: user, participant_users: [ user, other_user ])
      create(:conversation, created_by: non_member, participant_users: [ non_member, third_user ])

      get '/conversations', headers: auth_headers

      expect(response).to have_http_status(:ok)
      expect(response_json['conversations'].pluck('id')).to eq([ conversation.id ])
      expect(response_json['conversations'].first['participants'].first).not_to have_key('email')
    end

    it 'includes unread counts' do
      conversation = create(:conversation, created_by: user, participant_users: [ user, other_user ])
      create(:message, conversation: conversation, user: other_user, body: 'Unread')

      get '/conversations', headers: auth_headers

      expect(response_json['conversations'].first['unread_count']).to eq(1)
    end
  end

  describe 'GET /conversations/:id' do
    let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }

    it 'returns conversation details for members' do
      get "/conversations/#{conversation.id}", headers: auth_headers

      payload = response_json['conversation']
      expect(payload['id']).to eq(conversation.id)
      expect(payload['kind']).to eq('direct')
      expect(payload['created_by_id']).to eq(user.id)
      expect(payload['can_add_members']).to be(false)
      expect(response).to have_http_status(:ok)
    end

    it 'does not expose conversations to non-members' do
      get "/conversations/#{conversation.id}", headers: non_member_headers

      expect(response).to have_http_status(:not_found)
    end
  end

  describe 'POST /conversations/direct' do
    it 'creates a direct conversation' do
      expect {
        post '/conversations/direct',
             params: { conversation: { user_id: other_user.id } },
             headers: auth_headers
      }.to change(Conversation.direct, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(response_json['conversation']['participants'].pluck('id')).to contain_exactly(user.id, other_user.id)
    end

    it 'returns the existing direct conversation for the same pair' do
      existing = create(:conversation, created_by: user, participant_users: [ user, other_user ])

      expect {
        post '/conversations/direct',
             params: { conversation: { user_id: other_user.id } },
             headers: auth_headers
      }.not_to change(Conversation, :count)

      expect(response_json['conversation']['id']).to eq(existing.id)
    end

    it 'does not allow direct conversations with self' do
      post '/conversations/direct',
           params: { conversation: { user_id: user.id } },
           headers: auth_headers

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']['message']).to eq('You cannot create a direct conversation with yourself')
    end
  end

  describe 'POST /conversations/rooms' do
    it 'creates a room and adds the creator automatically' do
      post '/conversations/rooms',
           params: { conversation: { title: 'Launch', user_ids: [ other_user.id, third_user.id ] } },
           headers: auth_headers

      expect(response).to have_http_status(:created)
      expect(response_json['conversation']).to include('kind' => 'room', 'title' => 'Launch', 'created_by_id' => user.id)
      expect(response_json['conversation']['participants'].pluck('id')).to contain_exactly(user.id, other_user.id, third_user.id)
    end

    it 'does not allow rooms with more than ten members' do
      users = create_list(:user, 10)

      post '/conversations/rooms',
           params: { conversation: { title: 'Too large', user_ids: users.map(&:id) } },
           headers: auth_headers

      expect(response).to have_http_status(:unprocessable_entity)
      expect(response_json['error']['details']).to include('conversation_memberships')
    end
  end

  describe 'POST /conversations/:id/members' do
    let(:room) { create(:conversation, :room, created_by: user, participant_users: [ user, other_user ]) }
    let(:direct_conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }

    it 'allows the room creator to add members' do
      post "/conversations/#{room.id}/members",
           params: { conversation: { user_ids: [ third_user.id ] } },
           headers: auth_headers

      expect(response).to have_http_status(:ok)
      expect(room.reload.users).to include(third_user)
    end

    it 'does not allow a non-creator member to add members' do
      post "/conversations/#{room.id}/members",
           params: { conversation: { user_ids: [ third_user.id ] } },
           headers: other_auth_headers

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']['message']).to eq('Only the room creator can add members')
    end

    it 'does not allow members to be added to direct conversations' do
      post "/conversations/#{direct_conversation.id}/members",
           params: { conversation: { user_ids: [ third_user.id ] } },
           headers: auth_headers

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']['message']).to eq('You cannot add members to a direct conversation')
    end

    it 'does not allow duplicate members' do
      post "/conversations/#{room.id}/members",
           params: { conversation: { user_ids: [ other_user.id ] } },
           headers: auth_headers

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']['message']).to eq('User is already a member of this conversation')
    end

    it 'does not allow rooms to exceed ten members' do
      existing_users = create_list(:user, 8)
      full_room = create(:conversation, :room, created_by: user, participant_users: [ user, other_user ] + existing_users)

      post "/conversations/#{full_room.id}/members",
           params: { conversation: { user_ids: [ third_user.id ] } },
           headers: auth_headers

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']['message']).to eq('Room conversations can have at most 10 members')
    end

    it 'does not allow non-members to self-join rooms' do
      post "/conversations/#{room.id}/members",
           params: { conversation: { user_ids: [ non_member.id ] } },
           headers: non_member_headers

      expect(response).to have_http_status(:not_found)
    end
  end
end
