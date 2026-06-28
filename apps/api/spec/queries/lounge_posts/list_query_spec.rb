RSpec.describe LoungePosts::ListQuery do
  describe '#call' do
    subject(:query_result) { query.call }

    let(:query) { described_class.new(before_id: before_id, limit: limit) }
    let(:before_id) { nil }
    let(:limit) { 20 }
    let(:author) { create(:user) }
    let(:records) { query_result[:records].to_a }
    let(:pagination_records) { query_result[:pagination_scope].to_a }

    it 'exposes only call publicly' do
      expect(query.public_methods(false)).to contain_exactly(:call)
    end

    it 'returns records and pagination scope' do
      expect(query_result.keys).to contain_exactly(:records, :pagination_scope)
    end

    context 'when posts have different timestamps' do
      let(:older_post) { create(:lounge_post, created_at: 1.day.from_now) }
      let(:newer_post) { create(:lounge_post, created_at: 2.days.from_now) }

      it 'returns lounge posts newest first' do
        older_post
        newer_post

        expect(records.first(2)).to eq([ newer_post, older_post ])
      end
    end

    context 'when posts have the same timestamp' do
      let(:timestamp) { 3.days.from_now }
      let(:first_post) { create(:lounge_post, created_at: timestamp) }
      let(:second_post) { create(:lounge_post, created_at: timestamp) }

      it 'orders by id descending' do
        first_post
        second_post

        expect(records.first(2)).to eq([ second_post, first_post ])
      end
    end

    context 'when other post records exist' do
      let(:lounge_post) { create(:lounge_post) }
      let(:forum_post) { create(:post) }

      it 'includes only LoungePost records' do
        lounge_post
        forum_post

        expect(records).to include(lounge_post)
        expect(records).not_to include(forum_post)
        expect(records).to all(be_a(LoungePost))
      end
    end

    context 'with limit' do
      let(:limit) { 1 }
      let(:older_post) { create(:lounge_post, created_at: 1.day.from_now) }
      let(:newer_post) { create(:lounge_post, created_at: 2.days.from_now) }

      it 'limits returned records' do
        older_post
        newer_post

        expect(records).to eq([ newer_post ])
        expect(pagination_records.first(2)).to eq([ newer_post, older_post ])
        expect(pagination_records.size).to be > records.size
      end
    end

    context 'with before_id' do
      let(:oldest_post) { create(:lounge_post, created_at: 4.hours.ago) }
      let(:older_post) { create(:lounge_post, created_at: 3.hours.ago) }
      let(:cursor_post) { create(:lounge_post, created_at: 2.hours.ago) }
      let(:newer_post) { create(:lounge_post, created_at: 1.hour.ago) }
      let(:before_id) { cursor_post.id }
      let(:limit) { 1 }

      before do
        oldest_post
        older_post
        cursor_post
        newer_post
      end

      it 'returns records older than the cursor' do
        expect(records).to eq([ older_post ])
        expect(records).not_to include(cursor_post, newer_post)
      end

      it 'returns cursor-filtered pagination scope without the limit' do
        expect(pagination_records.first(2)).to eq([ older_post, oldest_post ])
        expect(pagination_records).not_to include(cursor_post, newer_post)
        expect(pagination_records.size).to be > records.size
      end
    end

    it 'preloads associations used by index serialization' do
      lounge_post_with_preloaded_associations

      result = records.first

      expect(preloaded_lounge_post_associations(result)).to all(be_loaded)
    end

    def preloaded_lounge_post_associations(lounge_post)
      [
        lounge_post.association(:reactions),
        lounge_post.association(:user),
        lounge_post.user.association(:avatar_attachment),
        lounge_post.user.avatar_attachment.association(:blob),
        lounge_post.association(:poll),
        lounge_post.poll.association(:poll_options),
        lounge_post.poll.association(:poll_votes),
        lounge_post.association(:images_attachments),
        lounge_post.images_attachments.first.association(:blob)
      ]
    end

    def lounge_post_with_preloaded_associations
      lounge_post = create(:lounge_post, user: author)
      attach_avatar(author)
      attach_image(lounge_post)
      create(:reaction, reactable: lounge_post, user: create(:user))
      create_poll_with_vote(lounge_post)
    end

    def create_poll_with_vote(lounge_post)
      poll = create(:poll, pollable: lounge_post)
      poll_option = create(:poll_option, poll: poll)
      create(:poll_vote, poll: poll, poll_option: poll_option, user: create(:user))
    end

    def attach_avatar(user)
      Rails.root.join('spec/fixtures/files/avatar.jpg').open do |file|
        user.avatar.attach(io: file, filename: 'avatar.jpg', content_type: 'image/jpeg')
      end
    end

    def attach_image(lounge_post)
      Rails.root.join('spec/fixtures/files/post-image.jpg').open do |file|
        lounge_post.images.attach(io: file, filename: 'post-image.jpg', content_type: 'image/jpeg')
      end
    end
  end
end
