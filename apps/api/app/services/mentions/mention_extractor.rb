module Mentions
  class MentionExtractor
    MAX_MENTIONED_USERS = 10
    USERNAME_PATTERN = /@([A-Za-z0-9_]+)/.freeze

    def initialize(body:, author:)
      @body = body.to_s
      @author = author
    end

    def call
      usernames_in_order.each_with_object([]) do |username, mentioned_users|
        break mentioned_users if mentioned_users.size >= MAX_MENTIONED_USERS

        user = users_by_username[username]
        next if user.blank? || user == author

        mentioned_users << user
      end
    end

    private

    attr_reader :body, :author

    def usernames_in_order
      @usernames_in_order ||= body.scan(USERNAME_PATTERN)
                                  .flatten
                                  .each_with_object([]) do |username, usernames|
        usernames << username unless usernames.include?(username)
      end
    end

    def users_by_username
      @users_by_username ||= User.where(username: usernames_in_order).index_by(&:username)
    end
  end
end
