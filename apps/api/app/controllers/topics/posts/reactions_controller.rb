module Topics
  module Posts
    class ReactionsController < ApplicationController
      before_action :authenticate_user!, only: :update

      def index
        render_payload(
          {
            likes: Reactions::UsersByKindQuery.new(reactable: post, kind: 'like').call,
            dislikes: Reactions::UsersByKindQuery.new(reactable: post, kind: 'dislike').call
          }
        )
      end

      def update
        return render_forbidden(message: 'You cannot react to your own post') unless post.reactable_by?(current_user)

        Reactions::ToggleService.new(
          user: current_user,
          reactable: post,
          kind: reaction_params[:kind]
        ).call

        render_payload(
          { post: serialize_as_hash(blueprint: PostBlueprint, value: post, options: post_serialization_options(post)) }
        )
      end

      private

      def topic
        @topic ||= Topic.find(params[:topic_id])
      end

      def post
        @post ||= topic.posts.find(post_id_param)
      end

      def reaction_params
        params.require(:reaction).permit(:kind)
      end

      def serialization_options
        { current_user: current_user }
      end

      def post_serialization_options(post)
        serialization_options.merge(
          ::Posts::IndexSerializationContextBuilder.new(
            posts: [ post ],
            current_user: current_user
          ).call
        )
      end

      def post_id_param
        params[:post_id] || params[:id]
      end
    end
  end
end
