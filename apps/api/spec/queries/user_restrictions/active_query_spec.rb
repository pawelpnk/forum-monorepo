RSpec.describe UserRestrictions::ActiveQuery do
  describe '#call' do
    subject(:result) do
      described_class.new(
        user: user,
        kind: kind
      ).call.to_a
    end

    let(:user) { create(:user) }
    let(:records_user) { user || create(:user) }
    let(:other_user) { create(:user) }
    let(:kind) { nil }

    let(:newest_posting_ban) do
      create(
        :user_restriction,
        user: records_user,
        kind: UserRestriction::POSTING_BAN,
        created_at: 1.hour.ago
      )
    end

    let(:oldest_posting_ban) do
      create(
        :user_restriction,
        user: records_user,
        kind: UserRestriction::POSTING_BAN,
        created_at: 2.hours.ago
      )
    end

    let(:login_ban) do
      create(
        :user_restriction,
        :login_ban,
        user: records_user,
        created_at: 3.hours.ago
      )
    end

    let(:expired_restriction) do
      create(
        :user_restriction,
        user: records_user,
        starts_at: 2.days.ago,
        expires_at: 1.day.ago
      )
    end

    let(:future_restriction) do
      create(
        :user_restriction,
        user: records_user,
        starts_at: 1.day.from_now,
        expires_at: 2.days.from_now
      )
    end

    let(:revoked_restriction) do
      create(
        :user_restriction,
        :revoked,
        user: records_user
      )
    end

    let(:other_user_restriction) do
      create(
        :user_restriction,
        user: other_user
      )
    end

    before do
      newest_posting_ban
      oldest_posting_ban
      login_ban
      expired_restriction
      future_restriction
      revoked_restriction
      other_user_restriction
    end

    it 'returns active restrictions for the user' do
      expect(result).to contain_exactly(
        newest_posting_ban,
        oldest_posting_ban,
        login_ban
      )
    end

    it 'orders restrictions by created_at desc' do
      expect(result).to eq([
        newest_posting_ban,
        oldest_posting_ban,
        login_ban
      ])
    end

    it 'excludes expired restrictions' do
      expect(result).not_to include(expired_restriction)
    end

    it 'excludes future restrictions' do
      expect(result).not_to include(future_restriction)
    end

    it 'excludes revoked restrictions' do
      expect(result).not_to include(revoked_restriction)
    end

    it 'excludes restrictions belonging to other users' do
      expect(result).not_to include(other_user_restriction)
    end

    context 'with kind filter' do
      let(:kind) { UserRestriction::POSTING_BAN }

      it 'returns only restrictions of the requested kind' do
        expect(result).to eq([
          newest_posting_ban,
          oldest_posting_ban
        ])
      end
    end

    context 'without user' do
      let(:user) { nil }

      it 'returns no restrictions' do
        expect(result).to be_empty
      end
    end
  end
end
