RSpec.describe Admin::Users::FindQuery do
  describe '#call' do
    subject(:result) { described_class.new(id: id).call }

    let(:id) { user.id }
    let(:user) { create(:user) }
    let(:restriction) { create(:user_restriction, :revoked, user: user) }

    context 'when user exists' do
      it { expect(result).to eq(user) }
    end

    context 'with restriction associations' do
      before do
        restriction
        result
      end

      it { expect(result.association(:user_restrictions)).to be_loaded }

      it { expect(result.user_restrictions.first.association(:moderator)).to be_loaded }

      it { expect(result.user_restrictions.first.association(:revoked_by)).to be_loaded }
    end

    context 'when user does not exist' do
      let(:id) { 0 }

      it { expect { result }.to raise_error(ActiveRecord::RecordNotFound) }
    end
  end
end
