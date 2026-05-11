module Reactions
  class UsersByKindQuery
    def initialize(reactable:, kind:)
      @reactable = reactable
      @kind = kind
    end

    def call
      reactable.reactions
               .where(kind: kind)
               .joins(:user)
               .order('users.username ASC')
               .pluck('users.id', 'users.username')
               .map { |id, username| { id: id, username: username } }
    end

    private

    attr_reader :reactable, :kind
  end
end
