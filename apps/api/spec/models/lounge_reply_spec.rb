RSpec.describe LoungeReply, type: :model do
  describe 'associations' do
    it 'belongs to a lounge post' do
      association = described_class.reflect_on_association(:lounge_post)

      expect(association.macro).to eq(:belongs_to)
      expect(association.options[:counter_cache]).to be_truthy
    end

    it 'belongs to a user' do
      expect(described_class.reflect_on_association(:user).macro).to eq(:belongs_to)
    end

    it 'has many reactions as a reactable' do
      association = described_class.reflect_on_association(:reactions)

      expect(association.macro).to eq(:has_many)
      expect(association.options[:as]).to eq(:reactable)
      expect(association.options[:dependent]).to eq(:destroy)
    end

    it 'has many notifications as a notifiable' do
      association = described_class.reflect_on_association(:notifications)

      expect(association.macro).to eq(:has_many)
      expect(association.options[:as]).to eq(:notifiable)
      expect(association.options[:dependent]).to eq(:destroy)
    end
  end

  describe 'validations' do
    it 'requires body' do
      lounge_reply = build(:lounge_reply, body: nil)

      expect(lounge_reply).not_to be_valid
    end

    it 'limits body to 10,000 characters' do
      lounge_reply = build(:lounge_reply, body: 'a' * 10_001)

      expect(lounge_reply).not_to be_valid
    end
  end

  describe '#editable_by?' do
    let(:owner) { create(:user) }
    let(:other_user) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:lounge_reply) { create(:lounge_reply, user: owner) }

    it 'returns true for owner within 15 minutes' do
      expect(lounge_reply.editable_by?(owner)).to be(true)
    end

    it 'returns false for owner after 15 minutes' do
      lounge_reply.update!(created_at: 16.minutes.ago)

      expect(lounge_reply.editable_by?(owner)).to be(false)
    end

    it 'returns true for admin' do
      lounge_reply.update!(created_at: 16.minutes.ago)

      expect(lounge_reply.editable_by?(admin)).to be(true)
    end

    it 'returns false for non-owner' do
      expect(lounge_reply.editable_by?(other_user)).to be(false)
    end
  end

  describe '#deletable_by?' do
    let(:member) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:lounge_reply) { create(:lounge_reply) }

    it 'returns true for admin only' do
      expect(lounge_reply.deletable_by?(admin)).to be(true)
      expect(lounge_reply.deletable_by?(member)).to be(false)
      expect(lounge_reply.deletable_by?(nil)).to be(false)
    end
  end

  describe '#reactable_by?' do
    let(:owner) { create(:user) }
    let(:other_user) { create(:user) }
    let(:lounge_reply) { create(:lounge_reply, user: owner) }

    it 'returns false for owner, true for authenticated non-owner, and false for nil' do
      expect(lounge_reply.reactable_by?(owner)).to be(false)
      expect(lounge_reply.reactable_by?(other_user)).to be(true)
      expect(lounge_reply.reactable_by?(nil)).to be(false)
    end
  end

  describe '#reportable_by?' do
    subject(:result) { lounge_reply.reportable_by?(candidate_user) }

    let(:owner) { create(:user) }
    let(:other_user) { create(:user) }
    let(:lounge_reply) { create(:lounge_reply, user: owner) }
    let(:candidate_user) { other_user }

    context 'when user is nil' do
      let(:candidate_user) { nil }

      it 'returns false' do
        expect(result).to be(false)
      end
    end

    context 'when user is the author' do
      let(:candidate_user) { owner }

      it 'returns false' do
        expect(result).to be(false)
      end
    end

    context 'when user is an authenticated non-author' do
      it 'returns true' do
        expect(result).to be(true)
      end
    end
  end
end
