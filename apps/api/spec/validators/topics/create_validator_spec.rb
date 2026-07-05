RSpec.describe Topics::CreateValidator do
  describe '#call' do
    subject(:validate_topic_creation) { described_class.new(user: user).call }

    let(:user) { instance_double(User, can_create_topic_today?: can_create_topic_today) }
    let(:can_create_topic_today) { true }

    before do
      allow(Subscription).to receive(:limit_reached?).with(user, 'Topic').and_return(false)
    end

    it 'does not raise for a valid user' do
      expect { validate_topic_creation }.not_to raise_error
    end

    context 'when the user is over the daily topic limit' do
      let(:can_create_topic_today) { false }

      it 'raises forbidden error' do
        expect { validate_topic_creation }.to raise_error(ForbiddenError, 'Daily topic limit reached')
      end

      it 'checks daily topic limit before subscription limit' do
        expect { validate_topic_creation }.to raise_error(ForbiddenError)

        expect(Subscription).not_to have_received(:limit_reached?)
      end
    end

    context 'when the user is over the topic subscription limit' do
      before do
        allow(Subscription).to receive(:limit_reached?).with(user, 'Topic').and_return(true)
      end

      it 'raises forbidden error' do
        expect { validate_topic_creation }.to raise_error(
          ForbiddenError,
          'Subscription limit reached. Unfollow something before creating a new thread.'
        )
      end
    end
  end
end
