class SubscriptionsController < ApplicationController
  before_action :authenticate_user!

  def index
    subscriptions = current_user.subscriptions.includes(:subscribable).order(created_at: :desc)

    render_payload(grouped_subscriptions(subscriptions))
  end

  def create
    subscribable = Subscription.find_subscribable!(
      subscription_params[:subscribable_type],
      subscription_params[:subscribable_id]
    )
    subscription = current_user.subscriptions.find_or_initialize_by(subscribable: subscribable)
    status = subscription.new_record? ? :created : :ok

    if subscription.new_record? && Subscription.limit_reached?(current_user, subscription.subscribable_type)
      return render_forbidden(message: 'Subscription limit reached')
    end

    subscription.last_seen_at ||= Time.current
    subscription.save!

    render_payload({ subscription: subscription_item(subscription) }, status: status)
  end

  def destroy
    subscribable = Subscription.find_subscribable!(
      subscription_params[:subscribable_type],
      subscription_params[:subscribable_id]
    )
    current_user.subscriptions.find_by(subscribable: subscribable)&.destroy!

    render_no_content
  end

  def seen
    subscribable = Subscription.find_subscribable!(
      subscription_params[:subscribable_type],
      subscription_params[:subscribable_id]
    )
    subscription = current_user.subscriptions.find_by(subscribable: subscribable)
    return render_no_content unless subscription

    attributes = { last_seen_at: Time.current }
    attributes[:last_seen_record_id] = subscription_params[:last_seen_record_id] if subscription_params.key?(:last_seen_record_id)

    subscription.update!(attributes)

    render_no_content
  end

  private

  def subscription_params
    source = params[:subscription].present? ? params.require(:subscription) : params
    source.permit(:subscribable_type, :subscribable_id, :last_seen_record_id)
  end

  def grouped_subscriptions(subscriptions)
    {
      topics: subscriptions.select { |subscription| subscription.subscribable_type == 'Topic' }.map { |subscription| subscription_item(subscription) },
      lounge_posts: subscriptions.select { |subscription| subscription.subscribable_type == 'LoungePost' }.map { |subscription| subscription_item(subscription) }
    }
  end

  def subscription_item(subscription)
    record = subscription.subscribable

    {
      type: subscription.subscribable_type,
      id: record.id,
      title: subscription_title(record),
      excerpt: subscription_excerpt(record),
      url: subscription_url(record),
      subscribed_at: subscription.created_at,
      unread_count: subscription.unread_count,
      last_target_url: subscription.last_target_url
    }
  end

  def subscription_title(record)
    case record
    when Topic
      record.title
    when LoungePost
      "Lounge post by #{record.user.username}"
    end
  end

  def subscription_excerpt(record)
    return nil if record.is_a?(Topic)

    record.body.truncate(160)
  end

  def subscription_url(record)
    case record
    when Topic
      "/topics/#{record.id}/posts"
    when LoungePost
      "/lounge#lounge-post-#{record.id}"
    end
  end
end
