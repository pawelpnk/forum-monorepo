RSpec.describe UserRestriction do
  describe '.active' do
    subject(:result) { described_class.active }

    let(:user) { create(:user) }
    let(:active_restriction) { create(:user_restriction, user: user) }
    let(:expired_restriction) do
      create(:user_restriction, user: user, starts_at: 2.days.ago, expires_at: 1.day.ago)
    end
    let(:future_restriction) do
      create(:user_restriction, user: user, starts_at: 1.day.from_now, expires_at: 2.days.from_now)
    end
    let(:revoked_restriction) { create(:user_restriction, :revoked, user: user) }

    it 'returns currently active restrictions only' do
      active_restriction
      expired_restriction
      future_restriction
      revoked_restriction

      expect(result).to contain_exactly(active_restriction)
    end
  end

  describe '#active?' do
    subject(:result) { restriction.active? }

    let(:restriction) { create(:user_restriction) }

    context 'when restriction is active' do
      it 'returns true' do
        expect(result).to be(true)
      end
    end

    context 'when restriction is revoked' do
      let(:restriction) { create(:user_restriction, :revoked) }

      it 'returns false' do
        expect(result).to be(false)
      end
    end
  end

  describe '#permanent?' do
    subject(:result) { restriction.permanent? }

    let(:restriction) { create(:user_restriction, :permanent) }

    it 'returns true when expires_at is blank' do
      expect(result).to be(true)
    end
  end

  describe 'posting area helpers' do
    let(:restriction) do
      build(
        :user_restriction,
        kind: UserRestriction::POSTING_BAN,
        metadata: {
          UserRestriction::FORUM_AREA => true,
          UserRestriction::LOUNGE_AREA => false,
          UserRestriction::MESSAGING_AREA => true
        }
      )
    end

    it 'reports selected posting areas' do
      expect(restriction.blocks_forum?).to be(true)
      expect(restriction.blocks_lounge?).to be(false)
      expect(restriction.blocks_messaging?).to be(true)
      expect(restriction.blocked_areas).to contain_exactly('forum', 'messaging')
    end
  end

  describe 'validations' do
    subject(:result) { restriction.valid? }

    context 'when expires_at is nil' do
      let(:restriction) { build(:user_restriction, :permanent) }

      it 'allows a permanent restriction' do
        expect(result).to be(true)
      end
    end

    context 'when expires_at is after starts_at' do
      let(:starts_at) { Time.current }
      let(:restriction) { build(:user_restriction, starts_at: starts_at, expires_at: starts_at + 1.hour) }

      it 'allows the restriction' do
        expect(result).to be(true)
      end
    end

    context 'when expires_at equals starts_at' do
      let(:starts_at) { Time.current }
      let(:restriction) { build(:user_restriction, starts_at: starts_at, expires_at: starts_at) }

      it 'rejects the restriction' do
        expect(result).to be(false)
        expect(restriction.errors[:expires_at]).to include('must be after starts_at')
      end
    end

    context 'when expires_at is before starts_at' do
      let(:starts_at) { Time.current }
      let(:restriction) { build(:user_restriction, starts_at: starts_at, expires_at: starts_at - 1.hour) }

      it 'rejects the restriction' do
        expect(result).to be(false)
        expect(restriction.errors[:expires_at]).to include('must be after starts_at')
      end
    end

    context 'when posting metadata contains reactions' do
      let(:restriction) do
        build(
          :user_restriction,
          kind: UserRestriction::POSTING_BAN,
          metadata: {
            UserRestriction::FORUM_AREA => true,
            'reactions' => true
          }
        )
      end

      it 'rejects unsupported metadata keys' do
        expect(result).to be(false)
        expect(restriction.errors[:metadata]).to include('contains unsupported posting areas: reactions')
      end
    end

    context 'when posting ban does not block an area' do
      let(:restriction) do
        build(
          :user_restriction,
          kind: UserRestriction::POSTING_BAN,
          metadata: {}
        )
      end

      it 'requires a selected posting area' do
        expect(result).to be(false)
        expect(restriction.errors[:metadata]).to include('must block at least one posting area')
      end
    end
  end
end
