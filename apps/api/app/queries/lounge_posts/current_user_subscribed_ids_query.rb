module LoungePosts
  class CurrentUserSubscribedIdsQuery
    def initialize(lounge_post_ids:, current_user:)
      @lounge_post_ids = lounge_post_ids
      @current_user = current_user
    end

    def call
      return {} if current_user.blank? || lounge_post_ids.empty?

      Subscription
        .where(user_id: current_user.id, subscribable_type: 'LoungePost', subscribable_id: lounge_post_ids)
        .pluck(:subscribable_id)
        .index_with(true)
    end

    private

    attr_reader :lounge_post_ids, :current_user
  end
end
