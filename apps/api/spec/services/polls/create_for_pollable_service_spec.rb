RSpec.describe Polls::CreateForPollableService do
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
