RSpec.describe LoungePosts::RepliesSerializationContextBuilder do
  describe '#call' do
    subject(:result) do
      described_class.new(
        replies: replies,
        current_user: current_user
      ).call
    end

    let(:current_user) { create(:user) }
    let(:records_user) { current_user || create(:user) }
    let(:author) { create(:user, username: 'reply_author') }
    let(:mentioned_user) { create(:user, username: 'reply_mention') }
    let(:other_mentioned_user) { create(:user, username: 'reply_other') }
    let(:first_reply) { create(:lounge_reply, user: author, body: 'Hello @reply_mention and @reply_author') }
    let(:second_reply) { create(:lounge_reply, user: author, body: 'Hi @reply_other and @missing_reply_user') }
    let(:replies) { [ first_reply, second_reply ] }

    before do
      mentioned_user
      other_mentioned_user

      create(:bookmark, user: records_user, bookmarkable: first_reply)
    end

    it 'builds bookmarked lounge reply ids for current user' do
      expect(result[:bookmarked_lounge_reply_ids_by_current_user]).to eq(
        first_reply.id => true
      )
    end

    it 'builds mentioned users by lounge reply id' do
      expect(result[:mentioned_users_by_lounge_reply_id]).to eq(expected_mentioned_users)
    end

    context 'without current user' do
      let(:current_user) { nil }

      it 'returns empty bookmarked lounge reply ids' do
        expect(result[:bookmarked_lounge_reply_ids_by_current_user]).to eq({})
      end
    end

    context 'with more than the maximum mentioned users' do
      let(:mentioned_users) do
        Array.new(11) do |index|
          create(:user, username: "reply_max_#{index}", email: "reply-max-#{index}@example.com")
        end
      end
      let(:first_reply) do
        create(:lounge_reply, user: author, body: mentioned_users.map { |user| "@#{user.username}" }.join(' '))
      end
      let(:second_reply) { create(:lounge_reply, user: author, body: 'No active mentions') }

      it 'limits active mentioned users' do
        expect(result[:mentioned_users_by_lounge_reply_id][first_reply.id]).to eq(
          expected_limited_mentioned_users
        )
      end
    end
  end

  def expected_mentioned_users
    {
      first_reply.id => [ user_payload(mentioned_user) ],
      second_reply.id => [ user_payload(other_mentioned_user) ]
    }
  end

  def expected_limited_mentioned_users
    mentioned_users.first(10).map { |user| user_payload(user) }
  end

  def user_payload(user)
    {
      id: user.id,
      username: user.username
    }
  end
end
