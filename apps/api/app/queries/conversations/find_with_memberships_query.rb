module Conversations
  class FindWithMembershipsQuery
    def initialize(user:, id:)
      @user = user
      @id = id
    end

    def call
      user.conversations
          .includes(conversation_memberships: :user)
          .find(id)
    end

    private

    attr_reader :user, :id
  end
end
