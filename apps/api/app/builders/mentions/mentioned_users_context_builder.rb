module Mentions
  class MentionedUsersContextBuilder
    USERNAME_PATTERN = Mentions::MentionExtractor::USERNAME_PATTERN
    MAX_MENTIONED_USERS = Mentions::MentionExtractor::MAX_MENTIONED_USERS

    def initialize(records:)
      @records = records
    end

    def call
      build_usernames_by_record_id
      fetch_mentioned_users
      build_context
    end

    private

    attr_reader :records, :usernames_by_record_id, :mentioned_users_by_username

    def build_usernames_by_record_id
      @usernames_by_record_id = records.each_with_object({}) do |record, usernames|
        usernames[record.id] = extract_usernames(record)
      end
    end

    def fetch_mentioned_users
      @mentioned_users_by_username = Mentions::MentionedUsersByUsernameQuery
                                     .new(usernames: mentioned_usernames)
                                     .call
    end

    def build_context
      records.each_with_object({}) do |record, mentions|
        mentions[record.id] = mentioned_users_for(record)
      end
    end

    def mentioned_users_for(record)
      usernames_for(record).each_with_object([]) do |username, mentioned_users|
        break mentioned_users if mention_limit_reached?(mentioned_users)

        user = mentioned_user_for(username)
        next unless include_mentioned_user?(user, record)

        mentioned_users << user_payload(user)
      end
    end

    def mentioned_usernames
      usernames_by_record_id.values.flatten.uniq
    end

    def usernames_for(record)
      usernames_by_record_id.fetch(record.id, [])
    end

    def extract_usernames(record)
      record.body.to_s
            .scan(USERNAME_PATTERN)
            .flatten
            .uniq
    end

    def mentioned_user_for(username)
      mentioned_users_by_username[username]
    end

    def include_mentioned_user?(user, record)
      user.present? && user.id != record.user_id
    end

    def mention_limit_reached?(mentioned_users)
      mentioned_users.size >= MAX_MENTIONED_USERS
    end

    def user_payload(user)
      {
        id: user.id,
        username: user.username
      }
    end
  end
end
