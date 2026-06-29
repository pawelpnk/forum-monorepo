RSpec.describe LoungePosts::MentionedUsersByUsernameQuery do
  describe '#call' do
    subject(:result) { described_class.new(usernames: usernames).call }

    let(:mentioned_user) { create(:user, username: 'mentioned_user') }
    let(:other_mentioned_user) { create(:user, username: 'other_user') }
    let(:unrequested_user) { create(:user, username: 'unrequested_user') }
    let(:usernames) { %w[mentioned_user other_user missing_user] }

    before do
      mentioned_user
      other_mentioned_user
      unrequested_user
    end

    it 'returns users indexed by username' do
      expect(result).to eq(
        'mentioned_user' => mentioned_user,
        'other_user' => other_mentioned_user
      )
    end

    it 'does not include users whose usernames are not requested' do
      expect(result).not_to include('unrequested_user' => unrequested_user)
    end

    context 'without usernames' do
      let(:usernames) { [] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end
  end
end
