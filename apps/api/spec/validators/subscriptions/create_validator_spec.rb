RSpec.describe Subscriptions::CreateValidator do
  describe '#call' do
    subject(:validate_subscription) do
      described_class.new(
        user: user,
        subscription: subscription
      ).call
    end

    let(:user) { instance_double(User) }
    let(:subscription) { instance_double(Subscription, new_record?: new_record, subscribable_type: 'Topic') }
    let(:new_record) { true }

    before do
      allow(Subscription).to receive(:limit_reached?).with(user, 'Topic').and_return(false)
    end

    context 'with an existing subscription' do
      let(:new_record) { false }

      it 'does not raise even if the limit is reached' do
        allow(Subscription).to receive(:limit_reached?).with(user, 'Topic').and_return(true)

        expect { validate_subscription }.not_to raise_error
      end
    end

    context 'with a new subscription' do
      it 'does not raise when the limit is not reached' do
        expect { validate_subscription }.not_to raise_error
      end

      it 'raises forbidden error when the limit is reached' do
        allow(Subscription).to receive(:limit_reached?).with(user, 'Topic').and_return(true)

        expect { validate_subscription }.to raise_error(ForbiddenError, 'Subscription limit reached')
      end
    end
  end
end
