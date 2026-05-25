module Categories
  class TopicsController < ApplicationController
    before_action :authenticate_user!, only: [ :create, :destroy ]
    before_action -> { enforce_posting_allowed!(UserRestriction::FORUM_AREA) }, only: :create

    def create
      return render_forbidden(message: 'Daily topic limit reached') unless current_user.can_create_topic_today?
      if Subscription.limit_reached?(current_user, 'Topic')
        return render_forbidden(
          message: 'Subscription limit reached. Unfollow something before creating a new thread.'
        )
      end

      topic = nil

      Topic.transaction do
        topic = category.topics.create!(
          title: topic_params[:title],
          user: current_user
        )

        topic.posts.create!(
          body: topic_params[:body],
          user: current_user
        )

        current_user.subscriptions.create!(
          subscribable: topic,
          last_seen_at: Time.current
        )
      end

      render_payload(
        { topic: serialize_as_hash(blueprint: TopicBlueprint, value: topic, options: serialization_options) },
        status: :created
      )
    end

    def destroy
      topic = category.topics.find(params[:id])
      return render_forbidden(message: 'You cannot delete this topic') unless current_user.admin?

      topic.destroy!

      render_no_content
    end

    def index
      topics = category.topics.order(:id)

      render_json(blueprint: TopicBlueprint, resource: topics, options: serialization_options)
    end

    private

    def category
      @category ||= Category.find(params[:category_id] || params[:id])
    end

    def topic_params
      params.require(:topic).permit(:title, :body)
    end

    def serialization_options
      { current_user: current_user }
    end
  end
end
