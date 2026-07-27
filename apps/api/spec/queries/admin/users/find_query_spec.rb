RSpec.describe Admin::Users::FindQuery do
  describe '#call' do
    subject(:result) { described_class.new(id: id).call }

    let(:id) { user.id }
    let(:user) { create(:user) }

    context 'when user exists' do
      it { expect(result).to eq(user) }
    end

    context 'with restriction associations' do
      let!(:active_restriction) do
        create(
          :user_restriction,
          user: user,
          revoked_at: nil,
          starts_at: 1.day.ago,
          expires_at: 1.day.from_now
        )
      end

      let!(:revoked_restriction) do
        create(:user_restriction, :revoked, user: user)
      end

      before { result }

      it { expect(result.association(:active_user_restrictions)).to be_loaded }

      it { expect(result.association(:user_restrictions_newest_first)).to be_loaded }

      it 'loads only active restrictions in active_user_restrictions' do
        expect(result.active_user_restrictions).to contain_exactly(active_restriction)
      end

      it 'loads all restrictions in newest-first association' do
        expect(result.user_restrictions_newest_first)
          .to contain_exactly(active_restriction, revoked_restriction)
      end

      it 'preloads moderator for active restrictions' do
        expect(result.active_user_restrictions.first.association(:moderator))
          .to be_loaded
      end

      it 'preloads revoked_by for active restrictions' do
        expect(result.active_user_restrictions.first.association(:revoked_by))
          .to be_loaded
      end

      it 'preloads moderator for newest-first restrictions' do
        expect(result.user_restrictions_newest_first.first.association(:moderator))
          .to be_loaded
      end

      it 'preloads revoked_by for newest-first restrictions' do
        expect(result.user_restrictions_newest_first.first.association(:revoked_by))
          .to be_loaded
      end
    end

    context 'when user does not exist' do
      let(:id) { 0 }

      it { expect { result }.to raise_error(ActiveRecord::RecordNotFound) }
    end
  end
end
