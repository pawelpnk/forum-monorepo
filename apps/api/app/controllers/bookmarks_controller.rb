class BookmarksController < ApplicationController
  before_action :authenticate_user!

  def index
    bookmarks = current_user.bookmarks.includes(:bookmarkable).order(created_at: :desc)

    render_payload(grouped_bookmarks(bookmarks))
  end

  def create
    bookmarkable = Bookmark.find_bookmarkable!(
      bookmark_params[:bookmarkable_type],
      bookmark_params[:bookmarkable_id]
    )
    bookmark = current_user.bookmarks.find_or_initialize_by(bookmarkable: bookmarkable)
    status = bookmark.new_record? ? :created : :ok

    if bookmark.new_record? && Bookmark.limit_reached?(current_user, bookmark.bookmarkable_type)
      return render_forbidden(message: 'Bookmark limit reached')
    end

    bookmark.save!

    render_payload({ bookmark: bookmark_item(bookmark) }, status: status)
  end

  def destroy
    bookmarkable = Bookmark.find_bookmarkable!(
      bookmark_params[:bookmarkable_type],
      bookmark_params[:bookmarkable_id]
    )
    current_user.bookmarks.find_by(bookmarkable: bookmarkable)&.destroy!

    render_no_content
  end

  private

  def bookmark_params
    source = params[:bookmark].present? ? params.require(:bookmark) : params
    source.permit(:bookmarkable_type, :bookmarkable_id)
  end

  def grouped_bookmarks(bookmarks)
    {
      topics: bookmarks.select { |bookmark| bookmark.bookmarkable_type == 'Topic' }.map { |bookmark| bookmark_item(bookmark) },
      posts: bookmarks.select { |bookmark| bookmark.bookmarkable_type == 'Post' }.map { |bookmark| bookmark_item(bookmark) },
      lounge_posts: bookmarks.select { |bookmark| bookmark.bookmarkable_type == 'LoungePost' }.map { |bookmark| bookmark_item(bookmark) },
      lounge_replies: bookmarks.select { |bookmark| bookmark.bookmarkable_type == 'LoungeReply' }.map { |bookmark| bookmark_item(bookmark) }
    }
  end

  def bookmark_item(bookmark)
    record = bookmark.bookmarkable

    {
      type: bookmark.bookmarkable_type,
      id: record.id,
      title: bookmark_title(record),
      excerpt: bookmark_excerpt(record),
      url: bookmark_url(record),
      bookmarked_at: bookmark.created_at
    }
  end

  def bookmark_title(record)
    case record
    when Topic
      record.title
    when Post
      "Post in #{record.topic.title}"
    when LoungePost
      "Lounge post by #{record.user.username}"
    when LoungeReply
      'Lounge reply'
    end
  end

  def bookmark_excerpt(record)
    return nil if record.is_a?(Topic)

    record.body.truncate(160)
  end

  def bookmark_url(record)
    case record
    when Topic
      "/topics/#{record.id}/posts"
    when Post
      "/topics/#{record.topic_id}/posts#post-#{record.id}"
    when LoungePost
      "/lounge#lounge-post-#{record.id}"
    when LoungeReply
      "/lounge#lounge-reply-#{record.id}"
    end
  end
end
