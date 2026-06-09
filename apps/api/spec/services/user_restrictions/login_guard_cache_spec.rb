RSpec.describe UserRestrictions::LoginGuardCache do
  before do
    Rails.cache.clear
  end

  describe '.cache_key' do
    let(:user) { create(:user) }

    it 'builds cache key from user' do
      expect(described_class.cache_key(user))
        .to eq("user_restrictions/login_guard/login_ban/#{user.id}")
    end

    it 'builds cache key from user id' do
      expect(described_class.cache_key(user.id))
        .to eq("user_restrictions/login_guard/login_ban/#{user.id}")
    end
  end

  describe '.fetch' do
    let(:user) { create(:user) }

    it 'caches value under login guard key' do # rubocop:disable RSpec/ExampleLength
      calls = 0

      first = described_class.fetch(user) do
        calls += 1
        true
      end

      second = described_class.fetch(user) do
        calls += 1
        false
      end

      expect(first).to be(true)
      expect(second).to be(true)
      expect(calls).to eq(1)
    end
  end

  describe '.clear' do
    let(:user) { create(:user) }

    it 'removes cached value' do # rubocop:disable RSpec/ExampleLength
      calls = 0

      described_class.fetch(user) do
        calls += 1
        true
      end

      described_class.clear(user)

      described_class.fetch(user) do
        calls += 1
        false
      end

      expect(calls).to eq(2)
    end

    it 'accepts user id' do
      described_class.fetch(user) { true }

      expect {
        described_class.clear(user.id)
      }.not_to raise_error
    end
  end
end
