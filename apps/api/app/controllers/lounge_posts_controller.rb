class LoungePostsController < ApplicationController
  before_action :authenticate_user!, only: [ :create, :update, :destroy ]

  def index
    lounge_posts = LoungePost
                   .includes(:user, :reactions, lounge_replies: [ :user, :reactions ])
                   .order(created_at: :desc, id: :desc)

    render_payload(
      {
        lounge_posts: serialize_as_hash(
          blueprint: LoungePostBlueprint,
          value: lounge_posts,
          options: serialization_options
        )
      }
    )
  end

  def create
    lounge_post = current_user.lounge_posts.new(lounge_post_params)

    lounge_post.save!

    render_payload(
      {
        lounge_post: serialize_as_hash(
          blueprint: LoungePostBlueprint,
          value: lounge_post,
          options: serialization_options
        )
      },
      status: :created
    )
  end

  def update
    return render_forbidden(message: 'You cannot edit this lounge post') unless lounge_post.editable_by?(current_user)

    lounge_post.update!(lounge_post_params)

    render_payload(
      {
        lounge_post: serialize_as_hash(
          blueprint: LoungePostBlueprint,
          value: lounge_post,
          options: serialization_options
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

  def lounge_post_params
    params.require(:lounge_post).permit(:body)
  end

  def serialization_options
    { current_user: current_user }
  end
end
