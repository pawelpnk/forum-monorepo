class BookmarksController < ApplicationController
  before_action :authenticate_user!

  def index
    bookmarks = Bookmarks::ListQuery.new(user: current_user).call

    render_payload(Bookmarks::GroupedResponseBuilder.new(bookmarks: bookmarks).call)
  end

  def create
    result = Bookmarks::CreateService.new(
      user: current_user,
      bookmarkable_type: bookmark_params[:bookmarkable_type],
      bookmarkable_id: bookmark_params[:bookmarkable_id]
    ).call

    render_payload(
      { bookmark: Bookmarks::ItemBuilder.new(bookmark: result.bookmark).call },
      status: result.status
    )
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
