module Users
  module Reactions
    class UpdateService
      def initialize(current_user:, username:, kind:)
        @current_user = current_user
        @username = username
        @kind = kind
      end

      def call
        find_profile_user
        validate_reaction
        toggle_reaction

        show_payload
      end

      private

      attr_reader :current_user, :username, :kind, :profile_user

      def find_profile_user
        @profile_user = User.find_by!(username: username)
      end

      def validate_reaction
        Users::Reactions::UpdateValidator.new(
          current_user: current_user,
          profile_user: profile_user
        ).call
      end

      def toggle_reaction
        ::Reactions::ToggleService.new(
          user: current_user,
          reactable: profile_user,
          kind: kind
        ).call
      end

      def show_payload
        Users::ShowPayloadBuilder.new(
          username: username,
          current_user: current_user
        ).call
      end
    end
  end
end
