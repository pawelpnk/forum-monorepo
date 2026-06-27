class NotificationsController < ApplicationController
  before_action :authenticate_user!

  def index
    index_payload = Notifications::IndexPayloadBuilder.new(user: current_user, params: params).call

    render_payload(
      {
        notifications: serialize_as_hash(
          blueprint: NotificationBlueprint,
          value: index_payload[:notifications]
        ),
        pagination: index_payload[:pagination]
      }
    )
  end

  def unread_count
    render_payload(Notifications::UnreadCountResponseBuilder.new(user: current_user).call)
  end

  def read
    read_payload = Notifications::ReadService.new(user: current_user, id: params[:id]).call

    render_payload(
      {
        notification: serialize_as_hash(
          blueprint: NotificationBlueprint,
          value: read_payload[:notification]
        ),
        unread_count: read_payload[:unread_count]
      }
    )
  end

  def read_all
    render_payload(Notifications::ReadAllResponseService.new(user: current_user).call)
  end
end
