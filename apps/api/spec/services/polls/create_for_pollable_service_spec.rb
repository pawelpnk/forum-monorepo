RSpec.describe Polls::CreateForPollableService do
  include ActiveSupport::Testing::TimeHelpers

  subject(:call_service) { service.call }

  let(:service) do
    described_class.new(
      pollable: pollable,
      poll_params: poll_params
    )
  end
  let(:pollable) { create(:lounge_post) }
  let(:poll_params) do
    {
      question: 'Which feature next?',
      options: [ ' Polls ', 'Games' ]
    }
  end

  it 'creates poll with options' do
    created_poll = nil

    expect { created_poll = call_service }.to change(Poll, :count).by(1)
      .and change(PollOption, :count).by(2)

    expect(created_poll.poll_options.map(&:body)).to eq([ 'Polls', 'Games' ])
    expect(created_poll.poll_options.map(&:position)).to eq([ 0, 1 ])
    expect(created_poll.question).to eq('Which feature next?')
    expect(created_poll.closes_at).to be_nil
  end

  context 'with a first topic post' do
    let(:topic) { create(:topic) }
    let(:pollable) { create(:post, topic: topic) }

    it 'creates poll for the first post in a topic' do
      expect { call_service }.to change(Poll, :count).by(1)
    end
  end

  context 'with a duration' do
    let(:current_time) { Time.zone.parse('2026-06-13 12:00:00') }
    let(:poll_params) do
      {
        question: 'Which feature next?',
        options: [ 'Polls', 'Games' ],
        duration: '3h'
      }
    end

    it 'sets closes_at from the whitelisted duration' do
      travel_to(current_time) do
        expect(call_service.closes_at).to eq(current_time + 3.hours)
      end
    end
  end

  context 'with an invalid duration' do
    let(:poll_params) do
      {
        question: 'Which feature next?',
        options: [ 'Polls', 'Games' ],
        duration: '2h'
      }
    end

    it 'raises validation error' do
      expect { call_service }.to raise_error(ValidationError, 'Poll duration is invalid') { |error|
        expect(error.details).to eq(duration: [ 'is not included in the list' ])
      }
    end
  end

  context 'when poll params are blank' do
    let(:poll_params) { nil }

    it 'returns nil' do
      expect(call_service).to be_nil
    end
  end

  context 'with fewer than two options' do
    let(:poll_params) { { question: 'Pick one', options: [ 'Only one' ] } }

    it 'raises validation error' do
      expect { call_service }.to raise_error(ValidationError, 'Poll options are invalid')
    end
  end

  context 'with too many options' do
    let(:poll_params) do
      {
        question: 'Pick one',
        options: Array.new(9) { |index| "Option #{index}" }
      }
    end

    it 'raises validation error' do
      expect { call_service }.to raise_error(ValidationError, 'Poll options are invalid')
    end
  end

  context 'with duplicate options' do
    let(:poll_params) { { question: 'Pick one', options: [ 'Polls', ' polls ' ] } }

    it 'raises validation error' do
      expect { call_service }.to raise_error(ValidationError, 'Poll options are invalid')
    end
  end

  context 'with later topic post' do
    let(:topic) { create(:topic) }
    let(:first_post) { create(:post, topic: topic) }
    let(:pollable) { create(:post, topic: topic) }

    it 'raises validation error' do
      first_post

      expect { call_service }.to raise_error(
        ValidationError,
        'Polls can only be attached to the first topic post or a lounge post'
      )
    end
  end
end
