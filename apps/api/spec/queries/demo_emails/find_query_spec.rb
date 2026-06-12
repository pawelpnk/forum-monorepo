RSpec.describe DemoEmails::FindQuery do
  describe '#call' do
    subject(:result) { described_class.new(user: requester, id: id).call }

    let(:requester) { user }
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:id) { own_email.id }
    let(:own_email) { create(:demo_email, recipient_email: user.email) }
    let(:other_email) { create(:demo_email, recipient_email: other_user.email) }

    context 'when email belongs to the user' do
      it { expect(result).to eq(own_email) }
    end

    context 'when email belongs to another user' do
      let(:id) { other_email.id }

      it { expect { result }.to raise_error(ActiveRecord::RecordNotFound) }
    end

    context 'when requester is admin' do
      let(:requester) { create(:user, :admin) }
      let(:id) { other_email.id }

      it { expect(result).to eq(other_email) }
    end
  end
end
