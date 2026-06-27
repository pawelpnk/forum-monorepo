module Posts
  module Reactions
    class IndexPayloadResponseBuilder
      def initialize(topic_id:, post_id:)
        @topic_id = topic_id
        @post_id = post_id
      end

      def call
        {
          likes: users_by_kind('like'),
          dislikes: users_by_kind('dislike')
        }
      end

      private

      attr_reader :topic_id, :post_id

      def users_by_kind(kind)
        ::Reactions::UsersByKindQuery.new(reactable: post, kind: kind).call
      end

      def post
        Post.find_by!(id: post_id, topic_id: topic_id)
      end
    end
  end
end
