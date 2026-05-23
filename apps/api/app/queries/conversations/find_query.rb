module Conversations
  class FindQuery
    def initialize(user:, id:)
      @user = user
      @id = id
    end

    def call
      user.conversations
          .includes(:created_by, :users, last_message: :user)
          .find(id)
    end

    private

    attr_reader :user, :id
  end
end
