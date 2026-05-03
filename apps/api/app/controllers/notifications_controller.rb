class NotificationsController < ApplicationController
  before_action :authenticate_user!

  def index
    notifications = current_user.received_notifications
                                .includes(:actor)
                                .order(created_at: :desc)

    render_payload(
      {
        notifications: serialize_as_hash(
          blueprint: NotificationBlueprint,
          value: notifications
        )
      }
    )
  end

  def unread_count
    render_payload({ unread_count: current_user.received_notifications.unread.count })
  end

  def read
    notification = current_user.received_notifications.find(params[:id])
    notification.update!(read_at: Time.current) if notification.read_at.nil?

    render_payload(
      {
        notification: serialize_as_hash(blueprint: NotificationBlueprint, value: notification),
        unread_count: current_user.received_notifications.unread.count
      }
    )
  end

  def read_all
    current_user.received_notifications.unread.update_all(read_at: Time.current)

    render_payload({ unread_count: current_user.received_notifications.unread.count })
  end
end
