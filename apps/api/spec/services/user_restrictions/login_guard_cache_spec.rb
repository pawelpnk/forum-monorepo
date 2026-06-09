RSpec.describe UserRestrictions::LoginGuardCache do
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
    subject(:fetch_value) { described_class.fetch(user) { true } }

    let(:user) { create(:user) }
    let(:cache_key) { "user_restrictions/login_guard/login_ban/#{user.id}" }

    before do
      allow(Rails.cache).to receive(:fetch).and_yield
    end

    it 'returns fetched value' do
      expect(fetch_value).to be(true)
    end

    it 'fetches value using login guard key and ttl' do
      fetch_value

      expect(Rails.cache)
        .to have_received(:fetch)
        .with(cache_key, expires_in: described_class::CACHE_TTL)
    end
  end

  describe '.clear' do
    subject(:clear_cache) { described_class.clear(user_or_id) }

    let(:user) { create(:user) }
    let(:user_or_id) { user }
    let(:cache_key) { "user_restrictions/login_guard/login_ban/#{user.id}" }

    before do
      allow(Rails.cache).to receive(:delete)
    end

    it 'deletes cache entry' do
      clear_cache

      expect(Rails.cache).to have_received(:delete).with(cache_key)
    end

    context 'with user id' do
      let(:user_or_id) { user.id }

      it 'deletes cache entry' do
        clear_cache

        expect(Rails.cache).to have_received(:delete).with(cache_key)
      end
    end
  end
end
