RSpec.describe Polls::VoteService do
  subject(:call_service) { service.call }

  let(:service) do
    described_class.new(
      poll_id: poll.id,
      user: user,
      poll_option_id: poll_option.id
    )
  end
  let(:poll) { create(:poll) }
  let(:poll_option) { create(:poll_option, poll: poll) }
  let(:user) { create(:user) }

  it 'finds poll by id' do
    allow(Poll).to receive(:find).with(poll.id).and_call_original

    call_service

    expect(Poll).to have_received(:find).with(poll.id)
  end

  it 'checks existing vote through the poll domain method' do
    allow(Poll).to receive(:find).with(poll.id).and_return(poll)
    allow(poll).to receive(:voted_by?).and_call_original

    call_service

    expect(poll).to have_received(:voted_by?).with(user)
  end

  it 'creates vote' do
    expect { call_service }.to change(PollVote, :count).by(1)
    expect(poll.poll_votes.last.poll_option).to eq(poll_option)
  end

  it 'creates vote through poll votes' do
    poll_votes = poll.poll_votes
    allow(Poll).to receive(:find).with(poll.id).and_return(poll)
    allow(poll).to receive(:poll_votes).and_return(poll_votes)
    allow(poll_votes).to receive(:create!).and_call_original

    call_service

    expect(poll_votes).to have_received(:create!).with(poll_option: poll_option, user: user)
  end

  it 'returns the reloaded poll' do
    allow(Poll).to receive(:find).with(poll.id).and_return(poll)
    allow(poll).to receive(:reload).and_call_original

    expect(call_service).to eq(poll)
    expect(poll).to have_received(:reload)
  end

  context 'when poll does not exist' do
    let(:service) do
      described_class.new(
        poll_id: 999_999,
        user: user,
        poll_option_id: poll_option.id
      )
    end

    it 'raises record not found' do
      expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
    end
  end

  context 'when poll option does not exist' do
    let(:service) do
      described_class.new(
        poll_id: poll.id,
        user: user,
        poll_option_id: 999_999
      )
    end

    it 'raises record not found' do
      expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
    end
  end

  context 'when user already voted' do
    let(:other_option) { create(:poll_option, poll: poll) }

    it 'rejects duplicate vote and keeps existing vote' do
      create(:poll_vote, poll: poll, poll_option: other_option, user: user)

      expect { call_service }.to raise_error(ForbiddenError, 'You have already voted in this poll')
      expect(poll.poll_votes.find_by(user: user).poll_option).to eq(other_option)
    end

    it 'does not attempt vote creation' do
      create(:poll_vote, poll: poll, poll_option: other_option, user: user)
      allow(poll.poll_votes).to receive(:create!)

      expect { call_service }.to raise_error(ForbiddenError)
      expect(poll.poll_votes).not_to have_received(:create!)
    end
  end

  context 'when option belongs to another poll' do
    let(:poll_option) { create(:poll_option, poll: create(:poll)) }

    it 'raises record not found' do
      expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
    end
  end

  context 'when poll has expired' do
    let(:poll) { create(:poll, closes_at: 1.minute.ago) }

    it 'rejects the vote before creating a record' do
      expect { call_service }.to raise_error(ForbiddenError, 'This poll has ended') { |error|
        expect(error.code).to eq('poll_closed')
      }
      expect(PollVote.where(poll: poll, user: user)).to be_empty
    end
  end
end
