class BookmarksController < ApplicationController
  before_action :authenticate_user!

  def index
    render_payload(Bookmarks::IndexResponseBuilder.new(user: current_user).call)
  end

  def create
    response = Bookmarks::CreateResponseService.new(
      user: current_user,
      bookmarkable_type: bookmark_params[:bookmarkable_type],
      bookmarkable_id: bookmark_params[:bookmarkable_id]
    ).call

    render_payload(response[:payload], status: response[:status])
  end

  def destroy
    Bookmarks::DestroyService.new(
      user: current_user,
      bookmarkable_type: bookmark_params[:bookmarkable_type],
      bookmarkable_id: bookmark_params[:bookmarkable_id]
    ).call

    render_no_content
  end

  private

  def bookmark_params
    source = params[:bookmark].present? ? params.require(:bookmark) : params
    source.permit(:bookmarkable_type, :bookmarkable_id)
  end
end
