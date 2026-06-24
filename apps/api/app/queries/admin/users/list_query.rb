module Admin
  module Users
    class ListQuery
      def call
        User.includes(active_user_restrictions: [ :moderator, :revoked_by ]).order(:username)
      end
    end
  end
end
