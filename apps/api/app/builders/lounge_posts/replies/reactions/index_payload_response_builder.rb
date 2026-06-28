module LoungePosts
  module Replies
    module Reactions
      class IndexPayloadResponseBuilder
        def initialize(lounge_post_id:, lounge_reply_id:)
          @lounge_post_id = lounge_post_id
          @lounge_reply_id = lounge_reply_id
        end

        def call
          {
            likes: users_by_kind('like'),
            dislikes: users_by_kind('dislike')
          }
        end

        private

        attr_reader :lounge_post_id, :lounge_reply_id

        def lounge_reply
          @lounge_reply ||= LoungeReply.find_by!(
            id: lounge_reply_id,
            lounge_post_id: lounge_post_id
          )
        end

        def users_by_kind(kind)
          ::Reactions::UsersByKindPayloadBuilder.new(
            reactable: lounge_reply,
            kind: kind
          ).call
        end
      end
    end
  end
end
