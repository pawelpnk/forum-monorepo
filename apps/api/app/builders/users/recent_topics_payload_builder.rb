module Users
  class RecentTopicsPayloadBuilder
    def initialize(user:, limit:)
      @user = user
      @limit = limit
    end

    def call
      load_topics
      build_payload
    end

    private

    attr_reader :user, :limit, :topics

    def load_topics
      @topics = Users::RecentTopicsQuery.new(user: user, limit: limit).call
    end

    def build_payload
      topics.map do |topic|
        build_topic_payload(topic)
      end
    end

    def build_topic_payload(topic)
      {
        id: topic.id,
        title: topic.title,
        category_id: topic.category_id,
        category_name: topic.category.name,
        created_at: topic.created_at
      }
    end
  end
end
