RSpec.describe Mentions::MentionedUsersContextBuilder do
  describe '#call' do
    subject(:result) { described_class.new(records: records).call }

    let(:author) { create(:user, username: 'author') }
    let(:alice) { create(:user, username: 'alice') }
    let(:bob) { create(:user, username: 'bob') }
    let(:record) { create(:lounge_post, user: author, body: body) }
    let(:records) { [ record ] }
    let(:body) { 'Hello @alice and @bob' }

    before do
      alice
      bob
    end

    it 'returns mentioned users grouped by record id' do
      expect(result).to eq(record.id => [ user_payload(alice), user_payload(bob) ])
    end

    context 'with repeated usernames' do
      let(:body) { '@alice again @alice and @bob' }

      it 'de-duplicates duplicate usernames per record' do
        expect(result).to eq(record.id => [ user_payload(alice), user_payload(bob) ])
      end
    end

    context 'with a self mention' do
      let(:body) { 'Hello @author and @alice' }

      it 'excludes self mentions' do
        expect(result).to eq(record.id => [ user_payload(alice) ])
      end
    end

    context 'with more than the maximum mentioned users' do
      let(:mentioned_names) { Array.new(11) { |index| "user_mention_#{index}" } }
      let(:mentioned_users) do
        mentioned_names.map.with_index do |username, index|
          create(:user, username: username, email: "mention-#{index}@example.com")
        end
      end
      let(:body) { mentioned_names.map { |username| "@#{username}" }.join(' ') }

      before do
        mentioned_users
      end

      it 'limits mentioned users' do
        expect(result).to eq(record.id => mentioned_users.first(10).map { |user| user_payload(user) })
      end
    end

    context 'with no valid mentioned users' do
      let(:body) { 'Hello @missing_user' }

      it 'returns an empty array' do
        expect(result).to eq(record.id => [])
      end
    end

    context 'with nil body' do
      let(:record) do
        instance_double(
          LoungePost,
          id: 123,
          body: nil,
          user_id: author.id
        )
      end

      it 'handles nil body through body.to_s behavior' do
        expect(result).to eq(123 => [])
      end
    end

    context 'with unknown usernames' do
      let(:body) { 'Hello @alice and @missing_user' }

      it 'ignores unknown usernames' do
        expect(result).to eq(record.id => [ user_payload(alice) ])
      end
    end

    context 'with mention-like text outside the current username pattern' do
      let(:body) { 'Hello @alice@example.com and @bob' }

      it 'extracts usernames using current behavior' do
        expect(result).to eq(record.id => [ user_payload(alice), user_payload(bob) ])
      end
    end
  end

  def user_payload(user)
    {
      id: user.id,
      username: user.username
    }
  end
end
