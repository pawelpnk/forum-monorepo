module LoungePosts
  class MentionedUsersByUsernameQuery
    def initialize(usernames:)
      @usernames = usernames
    end

    def call
      return {} if usernames.empty?

      User.where(username: usernames).index_by(&:username)
    end

    private

    attr_reader :usernames
  end
end
