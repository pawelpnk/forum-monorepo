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

      let(:active_restriction) do
        create(
          :user_restriction,
          user: restricted_user,
          revoked_at: nil,
          starts_at: 1.day.ago,
          expires_at: 1.day.from_now
        )
      end

      let(:revoked_restriction) do
        create(:user_restriction, :revoked, user: restricted_user)
      end

      let(:loaded_user) do
        result.find { |user| user.id == restricted_user.id }
      end

      before do
        active_restriction
        revoked_restriction
      end

      it { expect(loaded_user.association(:active_user_restrictions)).to be_loaded }

      it 'loads only active restrictions' do
        expect(loaded_user.active_user_restrictions)
          .to contain_exactly(active_restriction)
      end

      it 'preloads moderator association' do
        expect(
          loaded_user.active_user_restrictions.first.association(:moderator)
        ).to be_loaded
      end

      it 'preloads revoked_by association' do
        expect(
          loaded_user.active_user_restrictions.first.association(:revoked_by)
        ).to be_loaded
      end
    end
  end
end
