RSpec.describe 'Conversations', type: :request do
  let(:user) { create(:user) }
  let(:other_user) { create(:user) }
  let(:third_user) { create(:user) }
  let(:non_member) { create(:user) }
  let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
  let(:other_auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: other_user).call}" } }
  let(:non_member_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: non_member).call}" } }

  describe 'GET /conversations' do
    subject(:perform_request) { get '/conversations', headers: headers }

    let(:headers) { auth_headers }
    let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
    let(:other_conversation) { create(:conversation, created_by: non_member, participant_users: [ non_member, third_user ]) }
    let(:unread_message) { create(:message, conversation: conversation, user: other_user, body: 'Unread') }

    context 'when requester is a guest' do
      let(:headers) { {} }

      it 'requires authentication' do
        perform_request

        expect(response).to have_http_status(:unauthorized)
      end
    end

    context 'when requester is authenticated' do
      it 'lists only current user conversations' do
        conversation
        other_conversation

        perform_request

        expect(response).to have_http_status(:ok)
        expect(response_json['conversations'].pluck('id')).to eq([ conversation.id ])
      end

      it 'does not expose participant email' do
        conversation

        perform_request

        expect(response_json['conversations'].first['participants'].first).not_to have_key('email')
      end

      it 'includes participant online status without last_seen_at' do
        conversation

        perform_request

        participant = response_json['conversations'].first['participants'].find { |item| item['id'] == user.id }
        expect(participant).to include('online' => true)
        expect(participant).not_to have_key('last_seen_at')
      end

      it 'includes unread counts' do
        unread_message

        perform_request

        expect(response_json['conversations'].first['unread_count']).to eq(1)
      end

      it 'keeps last message payload behavior' do
        room_with_last_message_payload

        perform_request

        expect(message_payload).to include(last_message_expectation)
        expect(message_payload['read_by'].pluck('id')).to contain_exactly(other_user.id, user.id)
        expect(message_payload['unread_by'].pluck('id')).to contain_exactly(third_user.id)
      end

      it 'keeps index SQL query count bounded' do
        conversations_with_last_messages

        queries = capture_sql_queries { perform_request }

        expect(response).to have_http_status(:ok)
        expect(queries.size).to be <= 30
      end

      it 'uses batched queries for conversation list aggregates' do
        conversations_with_last_messages

        queries = capture_sql_queries { perform_request }

        expect(message_count_queries(queries).size).to eq(1)
        expect(message_reaction_count_queries(queries).size).to eq(1)
        expect(message_reaction_queries(queries).size).to be <= 2
        expect(conversation_membership_queries(queries).size).to be <= 4
      end
    end
  end

  describe 'GET /conversations/:id' do
    subject(:perform_request) { get "/conversations/#{conversation.id}", headers: headers }

    let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
    let(:headers) { auth_headers }

    context 'when requester is a member' do
      it 'returns conversation details' do
        perform_request

        payload = response_json['conversation']
        expect(payload['id']).to eq(conversation.id)
        expect(payload['kind']).to eq('direct')
        expect(payload['created_by_id']).to eq(user.id)
        expect(payload['can_add_members']).to be(false)
        expect(response).to have_http_status(:ok)
      end

      it 'returns conversation details with last message' do
        last_message = create_last_message_with_current_user_heart(conversation)

        perform_request

        expect(response).to have_http_status(:ok)
        expect(conversation_payload).to include('participants' => be_an(Array))
        expect(conversation_message_payload).to include(last_message_shape(last_message))
      end

      it 'does not expose participant email' do
        perform_request

        expect(response_json['conversation']['participants'].first).not_to have_key('email')
      end

      it 'uses batched aggregate queries for detail last message serialization' do
        create_last_message_with_current_user_heart(conversation)

        queries = capture_sql_queries { perform_request }

        expect(response).to have_http_status(:ok)
        expect_detail_query_counts_to_be_batched(queries)
      end
    end

    context 'when requester is not a member' do
      let(:headers) { non_member_headers }

      it 'does not expose the conversation' do
        perform_request

        expect(response).to have_http_status(:not_found)
      end
    end
  end

  describe 'POST /conversations/direct' do
    subject(:perform_request) do
      post '/conversations/direct',
           params: conversation_params,
           headers: auth_headers
    end

    let(:conversation_params) { { conversation: { user_id: other_user.id } } }

    context 'with a new direct conversation' do
      it 'creates a direct conversation' do
        expect { perform_request }.to change(Conversation.direct, :count).by(1)

        expect(response).to have_http_status(:created)
        expect(response_json['conversation']['participants'].pluck('id')).to contain_exactly(user.id, other_user.id)
      end
    end

    context 'when a direct conversation already exists for the pair' do
      let(:existing_conversation) do
        create(:conversation, created_by: user, participant_users: [ user, other_user ])
      end

      it 'returns the existing direct conversation' do
        existing_conversation

        expect { perform_request }.not_to change(Conversation, :count)
        expect(response_json['conversation']['id']).to eq(existing_conversation.id)
      end
    end

    context 'when target user is the current user' do
      let(:conversation_params) { { conversation: { user_id: user.id } } }

      it 'does not allow direct conversations with self' do
        perform_request

        expect(response).to have_http_status(:forbidden)
        expect(response_json['error']['message']).to eq('You cannot create a direct conversation with yourself')
      end
    end
  end

  describe 'POST /conversations/rooms' do
    subject(:perform_request) do
      post '/conversations/rooms',
           params: conversation_params,
           headers: auth_headers
    end

    let(:conversation_params) do
      {
        conversation: {
          title: 'Launch',
          user_ids: [ other_user.id, third_user.id ]
        }
      }
    end

    context 'with valid room params' do
      it 'creates a room' do
        perform_request

        expect(response).to have_http_status(:created)
        expect(response_json['conversation']).to include('kind' => 'room', 'title' => 'Launch', 'created_by_id' => user.id)
      end

      it 'adds the creator automatically' do
        perform_request

        expect(response_json['conversation']['participants'].pluck('id')).to contain_exactly(
          user.id,
          other_user.id,
          third_user.id
        )
      end
    end

    context 'when room member limit is exceeded' do
      let(:selected_users) { create_list(:user, 10) }
      let(:conversation_params) do
        {
          conversation: {
            title: 'Too large',
            user_ids: selected_users.map(&:id)
          }
        }
      end

      it 'does not allow rooms with more than ten members' do
        perform_request

        expect(response).to have_http_status(:unprocessable_entity)
        expect(response_json['error']['details']).to include('conversation_memberships')
      end
    end
  end

  describe 'POST /conversations/:id/members' do
    subject(:perform_request) do
      post "/conversations/#{conversation.id}/members",
           params: conversation_params,
           headers: headers
    end

    let(:conversation) { room }
    let(:headers) { auth_headers }
    let(:conversation_params) { { conversation: { user_ids: [ third_user.id ] } } }
    let(:room) { create(:conversation, :room, created_by: user, participant_users: [ user, other_user ]) }
    let(:direct_conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }

    context 'when requester is the room creator' do
      it 'allows the room creator to add members' do
        perform_request

        expect(response).to have_http_status(:ok)
        expect(room.reload.users).to include(third_user)
      end
    end

    context 'when requester is a non-creator member' do
      let(:headers) { other_auth_headers }

      it 'does not allow adding members' do
        perform_request

        expect(response).to have_http_status(:forbidden)
        expect(response_json['error']['message']).to eq('Only the room creator can add members')
      end
    end

    context 'with a direct conversation' do
      let(:conversation) { direct_conversation }

      it 'does not allow members to be added' do
        perform_request

        expect(response).to have_http_status(:forbidden)
        expect(response_json['error']['message']).to eq('You cannot add members to a direct conversation')
      end
    end

    context 'when adding duplicate members' do
      let(:conversation_params) { { conversation: { user_ids: [ other_user.id ] } } }

      it 'does not allow duplicate members' do
        perform_request

        expect(response).to have_http_status(:forbidden)
        expect(response_json['error']['message']).to eq('User is already a member of this conversation')
      end
    end

    context 'when room member limit would be exceeded' do
      let(:existing_users) { create_list(:user, 8) }
      let(:conversation) do
        create(:conversation, :room, created_by: user, participant_users: [ user, other_user ] + existing_users)
      end

      it 'does not allow rooms to exceed ten members' do
        perform_request

        expect(response).to have_http_status(:forbidden)
        expect(response_json['error']['message']).to eq('Room conversations can have at most 10 members')
      end
    end

    context 'when requester is not a member' do
      let(:headers) { non_member_headers }
      let(:conversation_params) { { conversation: { user_ids: [ non_member.id ] } } }

      it 'does not allow non-members to self-join rooms' do
        perform_request

        expect(response).to have_http_status(:not_found)
      end
    end
  end

  def room_with_last_message_payload
    create(:message_reaction, message: room_last_message, user: user)
    create(:message_reaction, message: room_last_message, user: third_user)
    room_conversation.conversation_memberships.find_by!(user: user).update!(last_read_message: room_last_message)
    room_conversation.update!(last_message: room_last_message)
  end

  def create_last_message_with_current_user_heart(conversation)
    last_message = create(:message, conversation: conversation, user: other_user)
    create(:message_reaction, message: last_message, user: user)
    conversation.update!(last_message: last_message)
    last_message
  end

  def room_conversation
    @room_conversation ||= create(
      :conversation,
      :room,
      created_by: user,
      participant_users: [ user, other_user, third_user ]
    )
  end

  def room_last_message
    @room_last_message ||= create(:message, conversation: room_conversation, user: other_user, body: 'Latest')
  end

  def message_payload
    response_json['conversations'].first['last_message']
  end

  def conversation_payload
    response_json['conversation']
  end

  def conversation_message_payload
    conversation_payload['last_message']
  end

  def last_message_expectation
    {
      'id' => room_last_message.id,
      'heart_count' => 2,
      'hearted_by_current_user' => true
    }
  end

  def last_message_shape(last_message)
    {
      'id' => last_message.id,
      'heart_count' => 1,
      'hearted_by_current_user' => true,
      'read_by' => be_an(Array),
      'unread_by' => be_an(Array)
    }
  end

  def expect_detail_query_counts_to_be_batched(queries)
    expect(queries.size).to be <= 30
    expect(message_count_queries(queries).size).to be <= 1
    expect(message_reaction_count_queries(queries).size).to eq(1)
    expect(message_reaction_queries(queries).size).to be <= 2
    expect(conversation_membership_queries(queries).size).to be <= 4
  end

  def conversations_with_last_messages
    3.times do
      participant = create(:user)
      conversation = create(:conversation, created_by: user, participant_users: [ user, participant ])
      message = create(:message, conversation: conversation, user: participant)
      create(:message_reaction, message: message, user: user)
      conversation.update!(last_message: message)
    end
  end

  def capture_sql_queries
    queries = []
    subscriber = ActiveSupport::Notifications.subscribe('sql.active_record') do |_name, _started, _finished, _id, payload|
      next if payload[:cached] || payload[:name].to_s.match?(/SCHEMA|TRANSACTION/)

      queries << payload[:sql].squish
    end

    yield

    queries
  ensure
    ActiveSupport::Notifications.unsubscribe(subscriber) if subscriber
  end

  def message_count_queries(queries)
    queries.select { |sql| sql.include?('COUNT(*)') && sql.include?('FROM "messages"') }
  end

  def message_reaction_count_queries(queries)
    queries.select { |sql| sql.include?('COUNT(*)') && sql.include?('FROM "message_reactions"') }
  end

  def message_reaction_queries(queries)
    queries.select { |sql| sql.include?('FROM "message_reactions"') }
  end

  def conversation_membership_queries(queries)
    queries.select { |sql| sql.include?('conversation_memberships') }
  end
end
