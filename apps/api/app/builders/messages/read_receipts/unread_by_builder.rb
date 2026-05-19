module Messages
  module ReadReceipts
    class UnreadByBuilder < BaseBuilder
      def call
        find_unread_memberships
        build_payload
      end

      private

      attr_reader :unread_memberships

      def find_unread_memberships
        @unread_memberships = memberships.select do |membership|
          unread_by_member?(membership)
        end
      end

      def unread_by_member?(membership)
        !message_author?(membership) && !membership_read_message?(membership)
      end

      def build_payload
        unread_memberships.map do |membership|
          user_payload(membership.user)
        end
      end
    end
  end
end
