class SubscriptionsController < ApplicationController
  before_action :authenticate_user!

  def index
    subscriptions = Subscriptions::ListQuery.new(user: current_user).call

    render_payload(
      Subscriptions::GroupedResponseBuilder.new(
        subscriptions: subscriptions,
        current_user: current_user
      ).call
    )
  end

  def create
    result = Subscriptions::CreateService.new(
      user: current_user,
      subscribable_type: subscription_params[:subscribable_type],
      subscribable_id: subscription_params[:subscribable_id]
    ).call

    render_payload(
      { subscription: Subscriptions::ItemBuilder.new(subscription: result.subscription).call },
      status: result.status
    )
  end

  def destroy
    Subscriptions::DestroyService.new(
      user: current_user,
      subscribable_type: subscription_params[:subscribable_type],
      subscribable_id: subscription_params[:subscribable_id]
    ).call

    render_no_content
  end

  def seen
    Subscriptions::MarkSeenService.new(
      user: current_user,
      subscribable_type: subscription_params[:subscribable_type],
      subscribable_id: subscription_params[:subscribable_id],
      last_seen_record_id: subscription_params[:last_seen_record_id]
    ).call

    render_no_content
  end

  private

  def subscription_params
    source = params[:subscription].present? ? params.require(:subscription) : params
    source.permit(:subscribable_type, :subscribable_id, :last_seen_record_id)
  end
end
