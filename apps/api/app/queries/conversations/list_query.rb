module Conversations
  class ListQuery
    def initialize(user:)
      @user = user
    end

    def call
      user.conversations
          .includes(:created_by, :users, last_message: :user)
          .order(updated_at: :desc)
    end

    private

    attr_reader :user
  end
end
