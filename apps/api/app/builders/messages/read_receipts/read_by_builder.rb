module Messages
  module ReadReceipts
    class ReadByBuilder < BaseBuilder
      def call
        find_read_memberships
        build_payload
      end

      private

      attr_reader :read_memberships

      def find_read_memberships
        @read_memberships = memberships.select do |membership|
          read_by_member?(membership)
        end
      end

      def read_by_member?(membership)
        message_author?(membership) || membership_read_message?(membership)
      end

      def build_payload
        read_memberships.map do |membership|
          user_payload(membership.user)
        end
      end
    end
  end
end
