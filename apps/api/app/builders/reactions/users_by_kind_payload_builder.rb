module Reactions
  class UsersByKindPayloadBuilder
    def initialize(reactable:, kind:)
      @reactable = reactable
      @kind = kind
    end

    def call
      load_user_rows
      build_payload
    end

    private

    attr_reader :reactable, :kind, :user_rows

    def load_user_rows
      @user_rows = Reactions::UsersByKindQuery.new(reactable: reactable, kind: kind).call
    end

    def build_payload
      user_rows.map do |id, username|
        {
          id: id,
          username: username
        }
      end
    end
  end
end
