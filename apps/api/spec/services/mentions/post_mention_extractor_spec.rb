RSpec.describe Mentions::PostMentionExtractor do
  describe '#call' do
    subject(:mentioned_users) { described_class.new(body: body, author: author).call }

    let(:author) { create(:user, username: 'author', email: 'author@example.com') }
    let(:alice) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:bob) { create(:user, username: 'bob', email: 'bob@example.com') }
    let(:body) { 'Hello @alice and @bob' }

    it 'extracts valid mentions' do
      alice
      bob

      expect(mentioned_users).to eq([ alice, bob ])
    end

    context 'with an unknown username' do
      let(:body) { 'Hello @alice and @ghost' }

      it 'ignores unknown usernames' do
        alice

        expect(mentioned_users).to eq([ alice ])
      end
    end

    context 'with an author self mention' do
      let(:body) { 'Hello @author and @alice' }

      it 'ignores author self mention' do
        alice

        expect(mentioned_users).to eq([ alice ])
      end
    end

    context 'with repeated usernames' do
      let(:body) { '@alice hi again @alice and @bob' }

      it 'deduplicates repeated username' do
        alice
        bob

        expect(mentioned_users).to eq([ alice, bob ])
      end
    end

    context 'with more than 10 active mentions' do
      let(:mentioned_names) { Array.new(11) { |index| "user_mention_#{index}" } }
      let(:active_users) do
        mentioned_names.map.with_index do |username, index|
          create(:user, username: username, email: "mention-#{index}@example.com")
        end
      end
      let(:body) { mentioned_names.map { |username| "@#{username}" }.join(' ') }

      it 'limits active mentions to 10' do
        active_users

        expect(mentioned_users).to eq(active_users.first(10))
      end
    end
  end
end
