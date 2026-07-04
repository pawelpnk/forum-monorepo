RSpec.describe Polls::VoteValidator do
  describe '#call' do
    subject(:call_validator) do
      described_class.new(
        poll: poll,
        user: user
      ).call
    end

    let(:poll) { create(:poll) }
    let(:poll_option) { create(:poll_option, poll: poll) }
    let(:user) { create(:user) }

    it 'does not raise for an active poll and user who has not voted' do
      expect { call_validator }.not_to raise_error
    end

    context 'with a closed poll' do
      let(:poll) { create(:poll, closes_at: 1.minute.ago) }

      it 'raises forbidden error with code' do
        expect { call_validator }.to raise_error(ForbiddenError, 'This poll has ended') { |error|
          expect(error.code).to eq('poll_closed')
        }
      end
    end

    context 'when user already voted' do
      before do
        create(:poll_vote, poll: poll, poll_option: poll_option, user: user)
      end

      it 'raises forbidden error with code' do
        expect { call_validator }.to raise_error(
          ForbiddenError,
          'You have already voted in this poll'
        ) { |error|
          expect(error.code).to eq('poll_already_voted')
        }
      end
    end
  end
end
