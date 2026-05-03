RSpec.describe Mentions::PostMentionExtractor do
  describe '#call' do
    let(:author) { create(:user, username: 'author', email: 'author@example.com') }
    let(:alice) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:bob) { create(:user, username: 'bob', email: 'bob@example.com') }

    it 'extracts valid mentions' do
      alice
      bob

      mentioned_users = described_class.new(body: 'Hello @alice and @bob', author: author).call

      expect(mentioned_users).to eq([ alice, bob ])
    end

    it 'ignores unknown usernames' do
      alice

      mentioned_users = described_class.new(body: 'Hello @alice and @ghost', author: author).call

      expect(mentioned_users).to eq([ alice ])
    end

    it 'ignores author self mention' do
      alice

      mentioned_users = described_class.new(body: 'Hello @author and @alice', author: author).call

      expect(mentioned_users).to eq([ alice ])
    end

    it 'deduplicates repeated username' do
      alice
      bob

      mentioned_users = described_class.new(body: '@alice hi again @alice and @bob', author: author).call

      expect(mentioned_users).to eq([ alice, bob ])
    end

    it 'limits active mentions to 10' do
      mentioned_names = Array.new(11) { |index| "user_mention_#{index}" }
      mentioned_users = mentioned_names.map.with_index do |username, index|
        create(:user, username: username, email: "mention-#{index}@example.com")
      end
      body = mentioned_names.map { |username| "@#{username}" }.join(' ')

      result = described_class.new(body: body, author: author).call

      expect(result).to eq(mentioned_users.first(10))
    end
  end
end
