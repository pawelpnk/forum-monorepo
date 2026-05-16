RSpec.describe Notifications::CreateSubscriptionNotificationsJob, type: :job do
  describe '#perform' do
    let(:service) { instance_double(Notifications::SubscriptionNotifierService, call: true) }
    let(:topic) { create(:topic) }
    let(:post_record) { create(:post, topic: topic) }
    let(:lounge_post) { create(:lounge_post) }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post) }

    before do
      allow(Notifications::SubscriptionNotifierService).to receive(:new).and_return(service)
    end

    it 'loads forum posts and delegates to the notifier service' do
      described_class.new.perform('Post', post_record.id)

      expect(Notifications::SubscriptionNotifierService).to have_received(:new).with(notifiable: post_record)
      expect(service).to have_received(:call)
    end

    it 'loads lounge replies and delegates to the notifier service' do
      described_class.new.perform('LoungeReply', lounge_reply.id)

      expect(Notifications::SubscriptionNotifierService).to have_received(:new).with(notifiable: lounge_reply)
      expect(service).to have_received(:call)
    end

    it 'raises not found for unsupported record types' do
      expect { described_class.new.perform('Topic', topic.id) }
        .to raise_error(ActiveRecord::RecordNotFound, /Unknown subscribable notification Topic/)
    end

    it 'raises not found when the record is missing' do
      expect { described_class.new.perform('Post', 123_456) }
        .to raise_error(ActiveRecord::RecordNotFound)
    end
  end
end
