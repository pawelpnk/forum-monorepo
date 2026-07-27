module Subscriptions
  class LatestRepliesByLoungePostIdQuery
    def initialize(lounge_post_ids:)
      @lounge_post_ids = lounge_post_ids
    end

    def call
      return {} if lounge_post_ids.empty?

      LoungeReply
        .select('DISTINCT ON (lounge_post_id) lounge_replies.*')
        .where(lounge_post_id: lounge_post_ids)
        .order(:lounge_post_id, created_at: :desc, id: :desc)
        .index_by(&:lounge_post_id)
    end

    private

    attr_reader :lounge_post_ids
  end
end
