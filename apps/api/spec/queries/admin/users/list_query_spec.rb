RSpec.describe Admin::Users::ListQuery do
  describe '#call' do
    subject(:result) { described_class.new.call.to_a }

    context 'when users exist' do
      let(:zoe) { create(:user, username: 'zoe') }
      let(:amy) { create(:user, username: 'amy') }
      let(:usernames) { result.map(&:username) }

      before do
        zoe
        amy
      end

      it { expect(result).to include(amy, zoe) }

      it { expect(usernames.index('amy')).to be < usernames.index('zoe') }
    end

    context 'with user restrictions' do
      let(:restricted_user) { create(:user, username: 'restricted') }
      let(:loaded_user) { result.find { |user| user.id == restricted_user.id } }
      let(:restriction) { create(:user_restriction, :revoked, user: restricted_user) }

      before { restriction }

      it { expect(loaded_user.association(:user_restrictions)).to be_loaded }

      it { expect(loaded_user.user_restrictions.first.association(:moderator)).to be_loaded }

      it { expect(loaded_user.user_restrictions.first.association(:revoked_by)).to be_loaded }
    end
  end
end
