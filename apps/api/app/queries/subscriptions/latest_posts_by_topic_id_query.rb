module Subscriptions
  class LatestPostsByTopicIdQuery
    def initialize(topic_ids:)
      @topic_ids = topic_ids
    end

    def call
      return {} if topic_ids.empty?

      Post
        .select('DISTINCT ON (topic_id) posts.*')
        .where(topic_id: topic_ids)
        .order(:topic_id, created_at: :desc, id: :desc)
        .index_by(&:topic_id)
    end

    private

    attr_reader :topic_ids
  end
end
