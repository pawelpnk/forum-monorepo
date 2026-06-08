module Conversations
  class FindQuery
    def initialize(user:, id:)
      @user = user
      @id = id
    end

    def call
      user.conversations
          .includes(
            :created_by,
            users: { avatar_attachment: :blob },
            conversation_memberships: { user: { avatar_attachment: :blob } },
            last_message: [
              { user: { avatar_attachment: :blob } },
              { images_attachments: :blob }
            ]
          )
          .find(id)
    end

    private

    attr_reader :user, :id
  end
end
