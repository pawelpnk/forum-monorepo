module Admin
  module UserRestrictions
    class CreateService
      DURATION_OPTIONS = {
        '1_hour' => 1.hour,
        '12_hours' => 12.hours,
        '1_day' => 1.day,
        '2_days' => 2.days,
        '3_days' => 3.days,
        '5_days' => 5.days,
        '10_days' => 10.days,
        '30_days' => 30.days,
        '90_days' => 90.days,
        '180_days' => 180.days,
        '1_year' => 1.year,
        '5_years' => 5.years
      }.freeze

      def initialize(moderator:, user_id:, attributes:)
        @moderator = moderator
        @user_id = user_id
        @attributes = attributes
      end

      def call
        find_user
        raise_if_restricting_self!
        normalize_metadata
        build_restriction
        save_restriction!

        restriction
      end

      private

      attr_reader :moderator, :user_id, :attributes, :user, :metadata, :restriction

      def find_user
        @user = User.find(user_id)
      end

      def raise_if_restricting_self!
        return unless user == moderator

        raise ForbiddenError, 'You cannot restrict yourself'
      end

      def normalize_metadata
        @metadata = {}
        return unless restriction_kind == ::UserRestriction::POSTING_BAN

        @metadata = ::UserRestriction::POSTING_AREAS.index_with do |area|
          blocked_area_names.include?(area) || ActiveModel::Type::Boolean.new.cast(raw_metadata[area])
        end
      end

      def blocked_area_names
        Array(attributes[:blocked_areas]).map(&:to_s) & ::UserRestriction::POSTING_AREAS
      end

      def raw_metadata
        (attributes[:metadata] || {}).to_h.stringify_keys.slice(*::UserRestriction::POSTING_AREAS)
      end

      def build_restriction
        @restriction = user.user_restrictions.build(
          moderator: moderator,
          kind: restriction_kind,
          reason: attributes[:reason],
          starts_at: Time.current,
          expires_at: expires_at,
          metadata: metadata
        )
      end

      def restriction_kind
        attributes[:kind]
      end

      def expires_at
        return nil if duration == 'permanent'
        return Time.zone.parse(attributes[:expires_at].to_s) if attributes[:expires_at].present?

        duration_value = DURATION_OPTIONS.fetch(duration) if duration.present?
        duration_value ? Time.current + duration_value : nil
      end

      def duration
        attributes[:duration].presence
      end

      def save_restriction!
        restriction.save!
        ::UserRestrictions::RequestCache.clear_user(user)
      end
    end
  end
end
