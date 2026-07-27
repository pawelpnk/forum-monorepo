RSpec.describe Polls::CreateForPollableValidator do
  describe '#call' do
    subject(:call_validator) do
      described_class.new(
        pollable: pollable,
        options: options,
        duration_key: duration_key,
        allowed_durations: allowed_durations
      ).call
    end

    let(:pollable) { create(:lounge_post) }
    let(:options) { [ 'Polls', 'Games' ] }
    let(:duration_key) { nil }
    let(:allowed_durations) { Polls::CreateForPollableService::ALLOWED_DURATIONS }

    it 'allows LoungePost' do
      expect { call_validator }.not_to raise_error
    end

    context 'with first topic post' do
      let(:topic) { create(:topic) }
      let(:pollable) { create(:post, topic: topic) }

      it 'allows the post' do
        expect { call_validator }.not_to raise_error
      end
    end

    context 'with non-first topic post' do
      let(:topic) { create(:topic) }
      let(:first_post) { create(:post, topic: topic) }
      let(:pollable) do
        first_post
        create(:post, topic: topic)
      end

      it 'raises validation error with details' do
        expect { call_validator }.to raise_error(
          ValidationError,
          'Polls can only be attached to the first topic post or a lounge post'
        ) { |error|
          expect(error.details).to eq(pollable: [ 'is not eligible for polls' ])
        }
      end
    end

    context 'with invalid duration' do
      let(:duration_key) { '2h' }

      it 'raises validation error with details' do
        expect { call_validator }.to raise_error(ValidationError, 'Poll duration is invalid') { |error|
          expect(error.details).to eq(duration: [ 'is not included in the list' ])
        }
      end
    end

    context 'with blank duration' do
      let(:duration_key) { nil }

      it 'does not raise' do
        expect { call_validator }.not_to raise_error
      end
    end

    context 'with too few options' do
      let(:options) { [ 'Only one' ] }

      it 'raises validation error with details' do
        expect_options_error("must have at least #{Poll::MIN_OPTIONS} options")
      end
    end

    context 'with too many options' do
      let(:options) { Array.new(Poll::MAX_OPTIONS + 1) { |index| "Option #{index}" } }

      it 'raises validation error with details' do
        expect_options_error("must have at most #{Poll::MAX_OPTIONS} options")
      end
    end

    context 'with a blank option' do
      let(:options) { [ 'Polls', '' ] }

      it 'raises validation error with details' do
        expect_options_error('cannot be blank')
      end
    end

    context 'with duplicate options' do
      let(:options) { [ 'Polls', 'polls' ] }

      it 'raises validation error with details' do
        expect_options_error('must be unique')
      end
    end

    def expect_options_error(message)
      expect { call_validator }.to raise_error(ValidationError, 'Poll options are invalid') { |error|
        expect(error.details).to eq(poll_options: [ message ])
      }
    end
  end
end
