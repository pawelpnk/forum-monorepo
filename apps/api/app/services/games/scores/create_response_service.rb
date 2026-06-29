module Games
  module Scores
    class CreateResponseService
      def initialize(user:, game_key:, attributes:)
        @user = user
        @game_key = game_key
        @attributes = attributes
      end

      def call
        submit_score
        build_response_payload

        response_payload
      end

      private

      attr_reader :user, :game_key, :attributes, :score, :response_payload

      def submit_score
        @score = Games::SubmitScoreService.new(
          user: user,
          game_key: game_key,
          attributes: attributes
        ).call
      end

      def build_response_payload
        @response_payload = Games::ScoreSubmissionResponseBuilder.new(
          score: score,
          user: user
        ).call
      end
    end
  end
end
