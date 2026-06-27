module UserFollows
  class CreateResponseService
    def initialize(user:, followed_id:)
      @user = user
      @followed_id = followed_id
    end

    def call
      create_user_follow
      build_payload

      {
        payload: payload,
        status: result.status
      }
    end

    private

    attr_reader :user, :followed_id, :result, :payload

    def create_user_follow
      @result = UserFollows::CreateService.new(user: user, followed_id: followed_id).call
    end

    def build_payload
      @payload = {
        user: UserFollows::ItemBuilder.new(user_follow: result.user_follow).call
      }
    end
  end
end
