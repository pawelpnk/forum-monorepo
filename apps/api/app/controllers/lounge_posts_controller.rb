class LoungePostsController < ApplicationController
  before_action :authenticate_user!, only: [ :create, :update, :destroy ]
  before_action -> { enforce_posting_allowed!(UserRestriction::LOUNGE_AREA) }, only: [ :create, :update ]

  def index
    pagination_params = Pagination::CursorParams.new(
      params: params,
      default_limit: 20
    ).call
    query = LoungePosts::ListQuery.new(
      before_id: pagination_params[:before_id],
      limit: pagination_params[:limit]
    )
    lounge_posts = query.call.to_a

    render_payload(
      {
        lounge_posts: serialize_as_hash(
          blueprint: LoungePostBlueprint,
          value: lounge_posts,
          options: index_serialization_options(lounge_posts)
        ),
        pagination: Pagination::InfiniteMetadataBuilder.new(
          scope: query.scope,
          records: lounge_posts
        ).call
      }
    )
  end

  def show
    lounge_post = lounge_post_for_show

    render_payload(
      {
        lounge_post: serialize_as_hash(
          blueprint: LoungePostBlueprint,
          value: lounge_post,
          options: lounge_post_serialization_options(lounge_post)
        )
      }
    )
  end

  def create
    if Subscription.limit_reached?(current_user, 'LoungePost')
      return render_forbidden(
        message: 'Subscription limit reached. Unfollow something before creating a new thread.'
      )
    end

    lounge_post = nil

    LoungePost.transaction do
      lounge_post = current_user.lounge_posts.create!(lounge_post_body_params)
      Polls::CreateForPollableService.new(
        pollable: lounge_post,
        poll_params: poll_params
      ).call
      Media::AttachImagesService.new(record: lounge_post, files: image_files).call
      current_user.subscriptions.create!(
        subscribable: lounge_post,
        last_seen_at: Time.current
      )
    end

    render_payload(
      {
        lounge_post: serialize_as_hash(
          blueprint: LoungePostBlueprint,
          value: lounge_post,
          options: lounge_post_serialization_options(lounge_post)
        )
      },
      status: :created
    )
  end

  def update
    return render_forbidden(message: 'You cannot edit this lounge post') unless lounge_post.editable_by?(current_user)

    lounge_post.update!(lounge_post_body_params)

    render_payload(
      {
        lounge_post: serialize_as_hash(
          blueprint: LoungePostBlueprint,
          value: lounge_post,
          options: lounge_post_serialization_options(lounge_post)
        )
      }
    )
  end

  def destroy
    return render_forbidden(message: 'You cannot delete this lounge post') unless lounge_post.deletable_by?(current_user)

    lounge_post.destroy!

    render_no_content
  end

  private

  def lounge_post
    @lounge_post ||= LoungePost.find(params[:id])
  end

  def lounge_post_for_show
    @lounge_post_for_show ||= LoungePost
                              .includes(
                                :reactions,
                                { user: { avatar_attachment: :blob } },
                                { poll: [ :poll_options, :poll_votes ] },
                                images_attachments: :blob
                              )
                              .find(params[:id])
  end

  def lounge_post_body_params
    params.require(:lounge_post).permit(:body)
  end

  def poll_params
    params.require(:lounge_post).permit(poll: [ :question, :duration, { options: [] } ])[:poll]
  end

  def image_files
    params.require(:lounge_post).permit(images: [])[:images]
  end

  def serialization_options
    { current_user: current_user }
  end

  def lounge_post_serialization_options(lounge_post)
    index_serialization_options([ lounge_post ])
  end

  def index_serialization_options(lounge_posts)
    serialization_options.merge(
      LoungePosts::IndexSerializationContextBuilder.new(
        lounge_posts: lounge_posts,
        current_user: current_user
      ).call
    )
  end
end
