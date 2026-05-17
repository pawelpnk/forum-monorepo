RSpec.describe Notifications::CreateFollowedUserNotificationsJob, type: :job do
  describe '#perform' do
    let(:service) { instance_double(Notifications::FollowedUserNotifierService, call: true) }
    let(:actor) { create(:user) }
    let(:topic) { create(:topic, user: actor) }
    let(:post_record) { create(:post, topic: topic, user: actor) }
    let(:lounge_post) { create(:lounge_post, user: actor) }

    before do
      allow(Notifications::FollowedUserNotifierService).to receive(:new).and_return(service)
    end

    it 'loads forum posts and delegates to the notifier service' do
      described_class.new.perform('Post', post_record.id)

      expect(Notifications::FollowedUserNotifierService).to have_received(:new).with(notifiable: post_record)
      expect(service).to have_received(:call)
    end

    it 'loads lounge posts and delegates to the notifier service' do
      described_class.new.perform('LoungePost', lounge_post.id)

      expect(Notifications::FollowedUserNotifierService).to have_received(:new).with(notifiable: lounge_post)
      expect(service).to have_received(:call)
    end

    it 'raises not found for unsupported record types' do
      expect { described_class.new.perform('Topic', topic.id) }
        .to raise_error(ActiveRecord::RecordNotFound, /Unknown followed user notification Topic/)
    end

    it 'raises not found when the record is missing' do
      expect { described_class.new.perform('Post', 123_456) }
        .to raise_error(ActiveRecord::RecordNotFound)
    end
  end
end
