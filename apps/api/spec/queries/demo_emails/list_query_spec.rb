RSpec.describe DemoEmails::ListQuery do
  describe '#call' do
    subject(:result) do
      described_class.new(
        user: requester,
        recipient_email: recipient_email,
        kind: kind,
        limit: limit
      ).call.to_a
    end

    let(:requester) { user }
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:recipient_email) { nil }
    let(:kind) { nil }
    let(:limit) { described_class::DEFAULT_LIMIT }

    context 'when requester is a member' do
      let(:own_email) { create(:demo_email, recipient_email: user.email) }
      let(:other_email) { create(:demo_email, recipient_email: other_user.email) }

      before do
        own_email
        other_email
      end

      it { expect(result).to contain_exactly(own_email) }

      it { expect(result).not_to include(other_email) }
    end

    context 'when member sends another recipient filter' do
      let(:recipient_email) { other_user.email }
      let(:own_email) { create(:demo_email, recipient_email: user.email) }
      let(:other_email) { create(:demo_email, recipient_email: other_user.email) }

      before do
        own_email
        other_email
      end

      it { expect(result).to contain_exactly(own_email) }

      it { expect(result).not_to include(other_email) }
    end

    context 'when requester is admin' do
      let(:requester) { create(:user, :admin) }
      let(:older_email) { create(:demo_email, recipient_email: user.email, created_at: 2.hours.ago) }
      let(:newer_email) { create(:demo_email, recipient_email: other_user.email, created_at: 1.hour.ago) }
      let(:email_ids) { result.map(&:id) & [ newer_email.id, older_email.id ] }

      before do
        older_email
        newer_email
      end

      it { expect(result).to include(newer_email, older_email) }

      it { expect(email_ids).to eq([ newer_email.id, older_email.id ]) }
    end

    context 'when admin filters by recipient' do
      let(:requester) { create(:user, :admin) }
      let(:recipient_email) { " #{other_user.email.upcase} " }
      let(:own_email) { create(:demo_email, recipient_email: user.email) }
      let(:other_email) { create(:demo_email, recipient_email: other_user.email) }

      before do
        own_email
        other_email
      end

      it { expect(result).to contain_exactly(other_email) }

      it { expect(result).not_to include(own_email) }
    end

    context 'with kind filter' do
      let(:kind) { 'security_notice' }
      let(:two_factor_email) { create(:demo_email, recipient_email: user.email, kind: 'email_2fa') }
      let(:security_email) { create(:demo_email, recipient_email: user.email, kind: 'security_notice') }

      before do
        two_factor_email
        security_email
      end

      it { expect(result).to contain_exactly(security_email) }

      it { expect(result).not_to include(two_factor_email) }
    end

    context 'with limit' do
      let(:limit) { 1 }
      let(:older_email) { create(:demo_email, recipient_email: user.email, created_at: 2.hours.ago) }
      let(:newer_email) { create(:demo_email, recipient_email: user.email, created_at: 1.hour.ago) }

      before do
        older_email
        newer_email
      end

      it { expect(result).to eq([ newer_email ]) }

      it { expect(result).not_to include(older_email) }
    end

    context 'with limit above max' do
      let(:limit) { described_class::MAX_LIMIT + 1 }
      let(:emails) { create_list(:demo_email, described_class::MAX_LIMIT + 1, recipient_email: user.email) }

      before { emails }

      it { expect(result.size).to eq(described_class::MAX_LIMIT) }
    end

    context 'with non-positive limit' do
      let(:limit) { 0 }
      let(:emails) { create_list(:demo_email, 2, recipient_email: user.email) }

      before { emails }

      it { expect(result.size).to eq(2) }
    end
  end
end
