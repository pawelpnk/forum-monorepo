RSpec.describe Topics::CreateService do
  include ActiveSupport::Testing::TimeHelpers

  describe '#call' do
    subject(:call_service) do
      described_class.new(
        category: category,
        user: user,
        title: title,
        body: body,
        poll_params: poll_params
      ).call
    end

    let(:category) { create(:category) }
    let(:user) { create(:user) }
    let(:title) { 'ActiveRecord' }
    let(:body) { 'Let us discuss associations.' }
    let(:poll_params) { { question: 'Which ORM?', options: [ 'ActiveRecord', 'Sequel' ] } }
    let(:poll_service) { instance_double(Polls::CreateForPollableService, call: true) }

    before do
      allow(Polls::CreateForPollableService).to receive(:new).and_return(poll_service)
    end

    context 'when the user cannot create a topic today' do
      before do
        allow(user).to receive(:can_create_topic_today?).and_return(false)
      end

      it 'raises a forbidden error' do
        expect { call_service }.to raise_error(ForbiddenError, 'Daily topic limit reached')
      end
    end

    context 'when the subscription limit is reached' do
      before do
        allow(Subscription).to receive(:limit_reached?).with(user, 'Topic').and_return(true)
      end

      it 'raises a forbidden error' do
        expect { call_service }.to raise_error(
          ForbiddenError,
          'Subscription limit reached. Unfollow something before creating a new thread.'
        )
      end
    end

    it 'creates a topic under the category' do
      expect { call_service }.to change { category.topics.count }.by(1)

      expect(category.topics.last).to have_attributes(title: title, user: user)
    end

    it 'creates the initial post under the topic' do
      topic = call_service

      expect(topic.posts.last).to have_attributes(body: body, user: user)
    end

    it 'calls the poll creation service with the initial post and poll params' do
      topic = call_service

      expect(Polls::CreateForPollableService).to have_received(:new).with(
        pollable: topic.posts.last,
        poll_params: poll_params
      )
      expect(poll_service).to have_received(:call)
    end

    it 'creates a subscription for the user' do
      current_time = Time.zone.local(2026, 4, 27, 12, 0, 0)

      travel_to(current_time) do
        topic = call_service
        subscription = user.subscriptions.find_by!(subscribable: topic)

        expect(subscription.last_seen_at).to be_within(1.second).of(current_time)
      end
    end

    it 'returns the created topic' do
      expect(call_service).to eq(Topic.last)
    end

    it 'wraps creation in a transaction' do
      allow(Topic).to receive(:transaction).and_call_original

      call_service

      expect(Topic).to have_received(:transaction).at_least(:once)
    end

    context 'when topic creation fails validation' do
      let(:title) { '' }

      it 'propagates the validation error' do
        expect { call_service }.to raise_error(ActiveRecord::RecordInvalid)
      end
    end

    context 'when poll creation raises an error' do
      let(:poll_error) { ValidationError.new('Poll options are invalid') }

      before do
        allow(poll_service).to receive(:call).and_raise(poll_error)
      end

      it 'propagates the service error' do
        expect { call_service }.to raise_error(poll_error)
      end

      it 'rolls back created records' do
        record_counts = [ Topic.count, Post.count, Subscription.count ]

        expect { call_service }.to raise_error(poll_error)
        expect([ Topic.count, Post.count, Subscription.count ]).to eq(record_counts)
      end
    end
  end
end
