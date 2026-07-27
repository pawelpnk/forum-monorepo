module Posts
  class CurrentUserReactionsQuery
    def initialize(post_ids:, current_user:)
      @post_ids = post_ids
      @current_user = current_user
    end

    def call
      return {} if current_user.blank? || post_ids.empty?

      Reaction
        .where(
          reactable_type: 'Post',
          reactable_id: post_ids,
          user_id: current_user.id
        )
        .pluck(:reactable_id, :kind)
        .to_h
    end

    private

    attr_reader :post_ids, :current_user
  end
end
