module Topics
  class CurrentUserSubscribedIdsQuery
    def initialize(topic_ids:, current_user:)
      @topic_ids = topic_ids
      @current_user = current_user
    end

    def call
      return Set.new if current_user.blank? || topic_ids.empty?

      Subscription
        .where(
          user_id: current_user.id,
          subscribable_type: 'Topic',
          subscribable_id: topic_ids
        )
        .pluck(:subscribable_id)
        .to_set
    end

    private

    attr_reader :topic_ids, :current_user
  end
end
