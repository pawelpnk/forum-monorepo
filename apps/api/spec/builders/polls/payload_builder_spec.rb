RSpec.describe Polls::PayloadBuilder do
  subject(:payload) { described_class.new(poll: poll, current_user: current_user).call }

  let(:current_user) { create(:user) }
  let(:closes_at) { Time.zone.parse('2026-06-13 15:00:00') }
  let(:poll) { create(:poll, closes_at: closes_at) }

  before do
    create(:poll_option, poll: poll, body: 'Polls', position: 0)
    create(:poll_option, poll: poll, body: 'Games', position: 1)
  end

  it 'returns expiration and voting state' do
    expect(payload).to include(
      created_at: poll.created_at,
      closes_at: closes_at,
      expired: false,
      can_vote: true
    )
  end

  context 'when poll has no closes_at' do
    let(:closes_at) { nil }

    it 'keeps the poll active' do
      expect(payload).to include(
        closes_at: nil,
        expired: false,
        can_vote: true
      )
    end
  end

  context 'when poll has expired' do
    let(:closes_at) { 1.minute.ago }

    it 'blocks voting in the payload' do
      expect(payload).to include(
        expired: true,
        can_vote: false
      )
    end
  end

  context 'when user has already voted' do
    before do
      create(:poll_vote, poll: poll, poll_option: poll.poll_options.first, user: current_user)
    end

    it 'marks the poll as not votable' do
      expect(payload).to include(
        expired: false,
        can_vote: false
      )
    end
  end

  context 'when current user is absent' do
    let(:current_user) { nil }

    it 'marks the poll as not votable' do
      expect(payload).to include(can_vote: false)
    end
  end
end
