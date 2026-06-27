module Topics
  module Posts
    class ReactionsController < ApplicationController
      before_action :authenticate_user!, only: :update

      def index
        render_payload(
          ::Posts::Reactions::IndexPayloadResponseBuilder.new(
            topic_id: params[:topic_id],
            post_id: params[:post_id] || params[:id]
          ).call
        )
      end

      def update
        post = ::Posts::Reactions::UpdateService.new(
          user: current_user,
          topic_id: params[:topic_id],
          post_id: params[:post_id] || params[:id],
          kind: reaction_params[:kind]
        ).call

        render_payload(
          { post: serialize_as_hash(blueprint: PostBlueprint, value: post, options: post_serialization_options(post)) }
        )
      end

      private

      def reaction_params
        params.require(:reaction).permit(:kind)
      end

      def post_serialization_options(post)
        serialization_options.merge(
          ::Posts::IndexSerializationContextBuilder.new(
            posts: [ post ],
            current_user: current_user
          ).call
        )
      end
    end
  end
end
