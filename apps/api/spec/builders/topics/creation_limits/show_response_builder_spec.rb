RSpec.describe Topics::CreationLimits::ShowResponseBuilder do
  subject(:payload) { described_class.new(current_user: user).call }

  context 'when user is admin' do
    let(:user) { create(:user, :admin) }

    it 'returns unlimited usage payload' do
      expect(payload).to eq(
        limit: nil,
        used: nil,
        remaining: nil,
        unlimited: true
      )
    end
  end

  context 'when user is member' do
    let(:user) { create(:user) }

    before do
      create_list(:topic, topics_created_today_count, user: user)
    end

    context 'with no topics created today' do
      let(:topics_created_today_count) { 0 }

      it 'returns full daily limit' do
        expect(payload).to eq(
          limit: User::DAILY_TOPIC_LIMIT,
          used: 0,
          remaining: 3,
          unlimited: false
        )
      end
    end

    context 'with some topics created today' do
      let(:topics_created_today_count) { 2 }

      it 'returns remaining daily limit' do
        expect(payload).to eq(
          limit: User::DAILY_TOPIC_LIMIT,
          used: 2,
          remaining: 1,
          unlimited: false
        )
      end
    end

    context 'with daily limit reached' do
      let(:topics_created_today_count) { 3 }

      it 'returns no remaining topics' do
        expect(payload).to eq(
          limit: User::DAILY_TOPIC_LIMIT,
          used: 3,
          remaining: 0,
          unlimited: false
        )
      end
    end
  end
end
