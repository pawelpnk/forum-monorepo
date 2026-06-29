module Posts
  class ReactionScoresQuery
    def initialize(post_ids:)
      @post_ids = post_ids
    end

    def call
      return {} if post_ids.empty?

      counts = reaction_counts

      post_ids.index_with do |post_id|
        counts.fetch([ post_id, 'like' ], 0) - counts.fetch([ post_id, 'dislike' ], 0)
      end
    end

    private

    attr_reader :post_ids

    def reaction_counts
      Reaction
        .where(reactable_type: 'Post', reactable_id: post_ids)
        .group(:reactable_id, :kind)
        .count
    end
  end
end
