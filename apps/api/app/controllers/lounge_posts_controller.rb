class LoungePostsController < ApplicationController
  before_action :authenticate_user!, only: [ :create, :update, :destroy ]
  before_action -> { enforce_posting_allowed!(UserRestriction::LOUNGE_AREA) }, only: [ :create, :update ]

  def index
    index_payload = LoungePosts::IndexPayloadBuilder.new(current_user: current_user, params: params).call

    render_payload(
      {
        lounge_posts: serialize_as_hash(
          blueprint: LoungePostBlueprint,
          value: index_payload[:lounge_posts],
          options: serialization_options.merge(index_payload[:serialization_context])
        ),
        pagination: index_payload[:pagination]
      }
    )
  end

  def show
    lounge_post = LoungePosts::ShowQuery.new(id: params[:id]).call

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
    lounge_post = LoungePosts::CreateService.new(
      current_user: current_user,
      attributes: lounge_post_body_params,
      poll_params: poll_params,
      image_files: image_files
    ).call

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
    lounge_post = LoungePosts::UpdateService.new(
      current_user: current_user,
      id: params[:id],
      attributes: lounge_post_body_params
    ).call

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
    LoungePosts::DestroyService.new(current_user: current_user, id: params[:id]).call

    render_no_content
  end

  private

  def lounge_post_body_params
    params.require(:lounge_post).permit(:body)
  end

  def poll_params
    params.require(:lounge_post).permit(poll: [ :question, :duration, { options: [] } ])[:poll]
  end

  def image_files
    params.require(:lounge_post).permit(images: [])[:images]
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
