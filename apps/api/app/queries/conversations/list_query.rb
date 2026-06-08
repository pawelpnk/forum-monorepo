module Conversations
  class ListQuery
    def initialize(user:)
      @user = user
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
          .order(updated_at: :desc)
    end

    private

    attr_reader :user
  end
end
