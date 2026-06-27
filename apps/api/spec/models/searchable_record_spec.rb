RSpec.describe SearchableRecord, type: :model do
  before do
    Notification.delete_all
    ContentReport.delete_all
    Reaction.delete_all
    Bookmark.delete_all
    Subscription.delete_all
    UserFollow.delete_all
    PollVote.delete_all
    PollOption.delete_all
    Poll.delete_all
    LoungeReply.delete_all
    LoungePost.delete_all
    Post.delete_all
    Topic.delete_all
    Category.delete_all
    UserSession.delete_all
    MessageReaction.delete_all
    ConversationMembership.update_all(last_read_message_id: nil)
    Conversation.update_all(last_message_id: nil)
    Message.delete_all
    ConversationMembership.delete_all
    Conversation.delete_all
    UserRestriction.delete_all
    GameScore.delete_all
    EmailTwoFactorChallenge.delete_all
    FilePackage.delete_all
    User.delete_all
    Sidekiq::Worker.clear_all
  end

  after do
    Notification.delete_all
    ContentReport.delete_all
    Reaction.delete_all
    Bookmark.delete_all
    Subscription.delete_all
    UserFollow.delete_all
    PollVote.delete_all
    PollOption.delete_all
    Poll.delete_all
    LoungeReply.delete_all
    LoungePost.delete_all
    Post.delete_all
    Topic.delete_all
    Category.delete_all
    UserSession.delete_all
    MessageReaction.delete_all
    ConversationMembership.update_all(last_read_message_id: nil)
    Conversation.update_all(last_message_id: nil)
    Message.delete_all
    ConversationMembership.delete_all
    Conversation.delete_all
    UserRestriction.delete_all
    GameScore.delete_all
    EmailTwoFactorChallenge.delete_all
    FilePackage.delete_all
    User.delete_all
    Sidekiq::Worker.clear_all
  end

  describe 'callbacks' do
    it 'registers create, update, and destroy commit callbacks for every searchable model' do
      [ User, Topic, Post, LoungePost, LoungeReply ].each do |record_class|
        callback_filters = record_class.__callbacks[:commit].map(&:filter)

        expect(callback_filters).to include(:enqueue_search_create)
        expect(callback_filters).to include(:enqueue_search_update)
        expect(callback_filters).to include(:enqueue_search_delete)
      end
    end

    it 'enqueues index job from the user create callback' do
      user = create(:user)
      allow(Search::IndexDocumentJob).to receive(:perform_async)

      user.send(:enqueue_search_create)

      expect(Search::IndexDocumentJob).to have_received(:perform_async).with('User', user.id)
    end

    it 'enqueues index job from the topic create callback' do
      topic = create(:topic)
      allow(Search::IndexDocumentJob).to receive(:perform_async)

      topic.send(:enqueue_search_create)

      expect(Search::IndexDocumentJob).to have_received(:perform_async).with('Topic', topic.id)
    end

    it 'enqueues index job from the forum post create callback' do
      post_record = create(:post)
      allow(Search::IndexDocumentJob).to receive(:perform_async)

      post_record.send(:enqueue_search_create)

      expect(Search::IndexDocumentJob).to have_received(:perform_async).with('Post', post_record.id)
    end

    it 'enqueues index job from the lounge post create callback' do
      lounge_post = create(:lounge_post)
      allow(Search::IndexDocumentJob).to receive(:perform_async)

      lounge_post.send(:enqueue_search_create)

      expect(Search::IndexDocumentJob).to have_received(:perform_async).with('LoungePost', lounge_post.id)
    end

    it 'enqueues index job from the lounge reply create callback' do
      lounge_reply = create(:lounge_reply)
      allow(Search::IndexDocumentJob).to receive(:perform_async)

      lounge_reply.send(:enqueue_search_create)

      expect(Search::IndexDocumentJob).to have_received(:perform_async).with('LoungeReply', lounge_reply.id)
    end

    it 'enqueues index job after updating a username' do
      user = create(:user)
      allow(Search::IndexDocumentJob).to receive(:perform_async)

      user.update!(username: 'updated_user')

      expect(Search::IndexDocumentJob).to have_received(:perform_async).with('User', user.id)
    end

    it 'enqueues index job after updating a topic title' do
      topic = create(:topic)
      allow(Search::IndexDocumentJob).to receive(:perform_async)

      topic.update!(title: 'Updated topic title')

      expect(Search::IndexDocumentJob).to have_received(:perform_async).with('Topic', topic.id)
    end

    it 'enqueues index job after updating a forum post body' do
      post_record = create(:post)
      allow(Search::IndexDocumentJob).to receive(:perform_async)

      post_record.update!(body: 'Updated forum post body')

      expect(Search::IndexDocumentJob).to have_received(:perform_async).with('Post', post_record.id)
    end

    it 'enqueues index job after updating a lounge post body' do
      lounge_post = create(:lounge_post)
      allow(Search::IndexDocumentJob).to receive(:perform_async)

      lounge_post.update!(body: 'Updated lounge post body')

      expect(Search::IndexDocumentJob).to have_received(:perform_async).with('LoungePost', lounge_post.id)
    end

    it 'enqueues index job after updating a lounge reply body' do
      lounge_reply = create(:lounge_reply)
      allow(Search::IndexDocumentJob).to receive(:perform_async)

      lounge_reply.update!(body: 'Updated lounge reply body')

      expect(Search::IndexDocumentJob).to have_received(:perform_async).with('LoungeReply', lounge_reply.id)
    end

    it 'enqueues delete job after destroying a user' do
      user = create(:user)
      allow(Search::DeleteDocumentJob).to receive(:perform_async)

      user.destroy!

      expect(Search::DeleteDocumentJob).to have_received(:perform_async).with("user:#{user.id}")
    end

    it 'enqueues delete job after destroying a topic' do
      topic = create(:topic)
      allow(Search::DeleteDocumentJob).to receive(:perform_async)

      topic.destroy!

      expect(Search::DeleteDocumentJob).to have_received(:perform_async).with("topic:#{topic.id}")
    end

    it 'enqueues delete job after destroying a forum post' do
      post_record = create(:post)
      allow(Search::DeleteDocumentJob).to receive(:perform_async)

      post_record.destroy!

      expect(Search::DeleteDocumentJob).to have_received(:perform_async).with("forum_post:#{post_record.id}")
    end

    it 'enqueues delete job after destroying a lounge post' do
      lounge_post = create(:lounge_post)
      allow(Search::DeleteDocumentJob).to receive(:perform_async)

      lounge_post.destroy!

      expect(Search::DeleteDocumentJob).to have_received(:perform_async).with("lounge_post:#{lounge_post.id}")
    end

    it 'enqueues delete job after destroying a lounge reply' do
      lounge_reply = create(:lounge_reply)
      allow(Search::DeleteDocumentJob).to receive(:perform_async)

      lounge_reply.destroy!

      expect(Search::DeleteDocumentJob).to have_received(:perform_async).with("lounge_reply:#{lounge_reply.id}")
    end
  end
end
