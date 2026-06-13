RSpec.describe 'Polls', type: :request do
  let(:user) { create(:user) }
  let(:headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }

  describe 'creating polls with content' do
    context 'when creating a topic' do
      subject(:perform_request) do
        post "/categories/#{category.id}/topics", params: params, headers: headers
      end

      let(:category) { create(:category) }
      let(:params) do
        {
          topic: {
            title: 'Feature ideas',
            body: 'Pick one',
            poll: {
              question: 'Which feature next?',
              options: [ 'Polls', 'Games' ]
            }
          }
        }
      end

      it 'creates poll on first post' do
        expect { perform_request }.to change(Poll, :count).by(1)

        expect(response).to have_http_status(:created)
        expect(Topic.last.posts.first.poll.question).to eq('Which feature next?')
      end

      it 'does not create topic when poll params are invalid' do
        params[:topic][:poll][:options] = [ 'Polls' ]

        expect { perform_request }.not_to change(Topic, :count)
        expect(response).to have_http_status(:unprocessable_entity)
      end
    end

    context 'when creating a later topic post' do
      subject(:perform_request) do
        post "/topics/#{topic.id}/posts", params: params, headers: headers
      end

      let(:topic) { create(:topic) }
      let(:first_post) { create(:post, topic: topic) }
      let(:params) do
        {
          post: {
            body: 'Reply with poll',
            poll: {
              question: 'Not allowed?',
              options: [ 'Yes', 'No' ]
            }
          }
        }
      end

      it 'rejects poll and rolls back post' do
        first_post

        expect { perform_request }.not_to change(Post, :count)
        expect(response).to have_http_status(:unprocessable_entity)
      end
    end

    context 'when creating a lounge post' do
      subject(:perform_request) { post '/lounge_posts', params: params, headers: headers }

      let(:params) do
        {
          lounge_post: {
            body: 'Lounge poll',
            poll: {
              question: 'Which snack?',
              duration: '3h',
              options: [ 'Tea', 'Coffee' ]
            }
          }
        }
      end
      let(:expected_poll_payload) do
        {
          'question' => 'Which snack?',
          'total_votes' => 0,
          'user_voted' => false,
          'expired' => false,
          'can_vote' => true
        }
      end

      it 'creates poll and returns poll payload' do
        perform_request
        poll_payload = response_json['lounge_post']['poll']

        expect(response).to have_http_status(:created)
        expect(poll_payload).to include(expected_poll_payload)
        expect(poll_payload['closes_at']).to be_present
      end
    end

    context 'when creating a lounge reply' do
      subject(:perform_request) do
        post "/lounge_posts/#{lounge_post.id}/replies", params: params, headers: headers
      end

      let(:lounge_post) { create(:lounge_post) }
      let(:params) do
        {
          lounge_reply: {
            body: 'Reply',
            poll: {
              question: 'Ignored?',
              options: [ 'Yes', 'No' ]
            }
          }
        }
      end

      it 'does not create poll' do
        expect { perform_request }.not_to change(Poll, :count)
        expect(response).to have_http_status(:created)
      end
    end
  end

  describe 'POST /polls/:poll_id/votes' do
    subject(:perform_request) do
      post "/polls/#{poll.id}/votes", params: params, headers: request_headers
    end

    let(:poll) { create(:poll) }
    let(:poll_option) { create(:poll_option, poll: poll) }
    let(:request_headers) { headers }
    let(:params) { { vote: { poll_option_id: poll_option.id } } }

    it 'creates vote and returns updated poll payload' do
      expect { perform_request }.to change(PollVote, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(response_json['poll']).to include(
        'total_votes' => 1,
        'user_voted' => true,
        'user_vote_option_id' => poll_option.id
      )
    end

    it 'returns option percentages' do
      perform_request

      expect(response_json['poll']['options'].first['percentage']).to eq(100)
    end

    context 'when requester is a guest' do
      let(:request_headers) { {} }

      it 'returns unauthorized' do
        perform_request

        expect(response).to have_http_status(:unauthorized)
      end
    end

    context 'when user already voted' do
      let(:other_option) { create(:poll_option, poll: poll) }

      it 'rejects duplicate vote without changing existing vote' do
        create(:poll_vote, poll: poll, poll_option: other_option, user: user)

        expect { perform_request }.not_to change(PollVote, :count)
        expect(response).to have_http_status(:forbidden)
        expect(response_json['error']['code']).to eq('poll_already_voted')
        expect(poll.poll_votes.find_by(user: user).poll_option).to eq(other_option)
      end
    end

    context 'when poll has expired' do
      let(:poll) { create(:poll, closes_at: 1.minute.ago) }

      it 'rejects the vote' do
        expect { perform_request }.not_to change(PollVote, :count)
        expect(response).to have_http_status(:forbidden)
        expect(response_json['error']['code']).to eq('poll_closed')
      end
    end

    context 'when option belongs to another poll' do
      let(:poll_option) { create(:poll_option, poll: create(:poll)) }

      it 'returns not found' do
        perform_request

        expect(response).to have_http_status(:not_found)
      end
    end
  end
end
