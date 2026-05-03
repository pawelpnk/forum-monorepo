module Topics
  module Posts
    class ReactionsController < ApplicationController
      before_action :authenticate_user!, only: :update

      def index
        render_payload(
          {
            likes: reaction_users_for('like'),
            dislikes: reaction_users_for('dislike')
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
          { post: serialize_as_hash(blueprint: PostBlueprint, value: post.reload, options: serialization_options) }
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

      def post_id_param
        params[:post_id] || params[:id]
      end

      def reaction_users_for(kind)
        post.reactions
          .where(kind: kind)
          .joins(:user)
          .order('users.username ASC')
          .pluck('users.id', 'users.username')
          .map { |id, username| { id: id, username: username } }
      end
    end
  end
end
