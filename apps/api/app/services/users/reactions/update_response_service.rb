module Users
  module Reactions
    class UpdateResponseService
      def initialize(current_user:, username:, kind:)
        @current_user = current_user
        @username = username
        @kind = kind
      end

      def call
        find_profile_user
        authorize_reaction
        toggle_reaction
        response_payload
      end

      private

      attr_reader :current_user, :username, :kind, :profile_user

      def find_profile_user
        @profile_user = User.find_by!(username: username)
      end

      def authorize_reaction
        return if profile_user.reactable_by?(current_user)

        raise ForbiddenError, 'You cannot react to yourself'
      end

      def toggle_reaction
        ::Reactions::ToggleService.new(
          user: current_user,
          reactable: profile_user,
          kind: kind
        ).call
      end

      def response_payload
        show_payload = Users::ShowPayloadBuilder.new(username: username, current_user: current_user).call

        {
          user: PublicUserBlueprint.render_as_hash(show_payload[:user], current_user: current_user),
          stats: show_payload[:stats],
          recent_topics: show_payload[:recent_topics],
          recent_posts: show_payload[:recent_posts]
        }
      end
    end
  end
end
