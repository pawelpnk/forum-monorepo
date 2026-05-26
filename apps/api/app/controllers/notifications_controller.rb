class NotificationsController < ApplicationController
  before_action :authenticate_user!

  def index
    pagination_params = Pagination::CursorParams.new(
      params: params,
      default_limit: 20
    ).call
    query = Notifications::ListQuery.new(
      user: current_user,
      before_id: pagination_params[:before_id],
      limit: pagination_params[:limit]
    )
    notifications = query.call

    render_payload(
      {
        notifications: serialize_as_hash(
          blueprint: NotificationBlueprint,
          value: notifications
        ),
        pagination: Pagination::InfiniteMetadataBuilder.new(
          scope: query.filtered_scope,
          records: notifications
        ).call
      }
    )
  end

  def unread_count
    render_payload({ unread_count: Notifications::UnreadCountQuery.new(user: current_user).call })
  end

  def read
    notification = current_user.received_notifications.find(params[:id])
    notification.update!(read_at: Time.current) if notification.read_at.nil?

    render_payload(
      {
        notification: serialize_as_hash(blueprint: NotificationBlueprint, value: notification),
        unread_count: Notifications::UnreadCountQuery.new(user: current_user).call
      }
    )
  end

  def read_all
    regular_unread_notifications.update_all(read_at: Time.current)

    render_payload({ unread_count: Notifications::UnreadCountQuery.new(user: current_user).call })
  end

  private

  def regular_unread_notifications
    current_user.received_notifications.unread
                .where.not(kind: %w[message content_report])
                .where("metadata ->> 'target_type' IS NULL OR metadata ->> 'target_type' NOT IN (?)", %w[conversation admin_report])
  end
end
