module UserFollows
  class CreateResponseService
    def initialize(user:, followed_id:)
      @user = user
      @followed_id = followed_id
    end

    def call
      find_followed
      validate_follow_target
      find_user_follow
      set_status
      validate_user_follow
      save_user_follow!
      build_payload

      response
    end

    private

    attr_reader :user,
                :followed_id,
                :followed,
                :user_follow,
                :status,
                :payload

    def find_followed
      @followed = User.find(followed_id)
    end

    def validate_follow_target
      UserFollows::CreateTargetValidator.new(
        user: user,
        followed: followed
      ).call
    end

    def find_user_follow
      @user_follow = user.following_relationships.find_or_initialize_by(followed: followed)
    end

    def set_status
      @status = user_follow.new_record? ? :created : :ok
    end

    def validate_user_follow
      UserFollows::CreateValidator.new(
        user: user,
        user_follow: user_follow
      ).call
    end

    def save_user_follow!
      user_follow.save!
    end

    def build_payload
      @payload = { user: UserFollows::ItemBuilder.new(user_follow: user_follow).call }
    end

    def response
      { payload: payload, status: status }
    end
  end
end
