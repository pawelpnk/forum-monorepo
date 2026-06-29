RSpec.describe Subscriptions::IndexSerializationContextBuilder do
  describe '#call' do
    subject(:result) do
      described_class.new(
        subscriptions: subscriptions,
        current_user: current_user
      ).call
    end

    let(:current_user) { instance_double(User) }
    let(:subscription) { instance_double(Subscription) }
    let(:subscriptions) { [ subscription ] }
    let(:unread_counts) { { subscription => 2 } }
    let(:last_target_urls) { { subscription => '/topics/1/posts' } }
    let(:unread_counts_context_builder) do
      instance_double(Subscriptions::UnreadCountsContextBuilder, call: unread_counts)
    end
    let(:last_target_urls_context_builder) do
      instance_double(Subscriptions::LastTargetUrlsContextBuilder, call: last_target_urls)
    end

    before do
      allow(Subscriptions::UnreadCountsContextBuilder)
        .to receive(:new)
        .with(subscriptions: subscriptions)
        .and_return(unread_counts_context_builder)
      allow(Subscriptions::LastTargetUrlsContextBuilder)
        .to receive(:new)
        .with(subscriptions: subscriptions)
        .and_return(last_target_urls_context_builder)
    end

    it 'returns the context keys' do
      expect(result.keys).to contain_exactly(
        :unread_counts_by_subscription_id,
        :last_target_urls_by_subscription_id
      )
    end

    it 'delegates unread count map building' do
      result

      expect(Subscriptions::UnreadCountsContextBuilder)
        .to have_received(:new)
        .with(subscriptions: subscriptions)
      expect(unread_counts_context_builder).to have_received(:call)
    end

    it 'delegates last target URL map building' do
      result

      expect(Subscriptions::LastTargetUrlsContextBuilder)
        .to have_received(:new)
        .with(subscriptions: subscriptions)
      expect(last_target_urls_context_builder).to have_received(:call)
    end

    it 'preserves the context shape' do
      expect(result).to eq(
        unread_counts_by_subscription_id: unread_counts,
        last_target_urls_by_subscription_id: last_target_urls
      )
    end
  end
end
