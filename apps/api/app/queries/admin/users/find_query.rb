module Admin
  module Users
    class FindQuery
      def initialize(id:)
        @id = id
      end

      def call
        User.includes(user_restrictions: [ :moderator, :revoked_by ]).find(id)
      end

      private

      attr_reader :id
    end
  end
end
