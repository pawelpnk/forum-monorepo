module Conversations
  class UnreadCountsQuery
    def initialize(conversation_ids:, current_user:)
      @conversation_ids = conversation_ids
      @current_user = current_user
    end

    def call
      return {} if current_user.blank? || conversation_ids.empty?

      Message
        .joins(current_membership_join)
        .where(conversation_id: conversation_ids)
        .where.not(user_id: current_user.id)
        .where(
          'current_memberships.last_read_message_id IS NULL ' \
          'OR messages.id > current_memberships.last_read_message_id'
        )
        .group(:conversation_id)
        .count
    end

    private

    attr_reader :conversation_ids, :current_user

    def current_membership_join
      ActiveRecord::Base.sanitize_sql_array(
        [
          'INNER JOIN conversation_memberships current_memberships ' \
          'ON current_memberships.conversation_id = messages.conversation_id ' \
          'AND current_memberships.user_id = ?',
          current_user.id
        ]
      )
    end
  end
end
