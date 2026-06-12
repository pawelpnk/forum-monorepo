RSpec.describe Notifications::UnreadCountQuery do
  describe '#call' do
    subject(:result) { described_class.new(user: user).call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:actor) { create(:user) }

    before do
      create(:notification, recipient: user, actor: actor, read_at: nil)
      create(:notification, recipient: user, actor: actor, read_at: 1.minute.ago)
      create(:notification, :message, recipient: user, actor: actor, read_at: nil)
      create(:notification, recipient: user, actor: actor, kind: 'content_report', read_at: nil)
      create(:notification, recipient: other_user, actor: actor, read_at: nil)
    end

    it { expect(result).to eq(1) }
  end
end
