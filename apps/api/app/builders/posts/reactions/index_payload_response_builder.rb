module Posts
  module Reactions
    class IndexPayloadResponseBuilder
      def initialize(topic_id:, post_id:)
        @topic_id = topic_id
        @post_id = post_id
      end

      def call
        find_post
        load_likes
        load_dislikes

        response_payload
      end

      private

      attr_reader :topic_id, :post_id, :post, :likes, :dislikes

      def find_post
        @post = Post.find_by!(
          id: post_id,
          topic_id: topic_id
        )
      end

      def load_likes
        @likes = ::Reactions::UsersByKindPayloadBuilder.new(reactable: post, kind: 'like').call
      end

      def load_dislikes
        @dislikes = ::Reactions::UsersByKindPayloadBuilder.new(reactable: post, kind: 'dislike').call
      end

      def response_payload
        {
          likes: likes,
          dislikes: dislikes
        }
      end
    end
  end
end
