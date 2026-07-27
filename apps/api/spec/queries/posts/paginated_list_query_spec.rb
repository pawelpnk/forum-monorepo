RSpec.describe Posts::PaginatedListQuery do
  describe '#call' do
    subject(:query_result) { query.call }

    let(:topic) { create(:topic) }
    let(:other_topic) { create(:topic) }
    let(:page) { 1 }
    let(:per_page) { described_class::DEFAULT_PER_PAGE }
    let(:query) { described_class.new(topic_id: topic.id, page: page, per_page: per_page) }
    let(:records) { query_result[:records].to_a }
    let(:pagination_records) { query_result[:pagination_scope].to_a }

    it 'exposes only call publicly' do
      expect(query.public_methods(false)).to contain_exactly(:call)
    end

    context 'when topic has no posts' do
      it 'returns topic, empty records, and empty pagination scope' do
        expect(query_result.keys).to contain_exactly(:topic, :records, :pagination_scope)
        expect(query_result[:topic]).to eq(topic)
        expect(records).to be_empty
        expect(pagination_records).to be_empty
      end
    end

    it 'finds the topic by topic id' do
      allow(Topic).to receive(:find).and_call_original

      query_result

      expect(Topic).to have_received(:find).with(topic.id)
    end

    it 'returns the found topic' do
      expect(query_result[:topic]).to eq(topic)
    end

    context 'with posts from multiple topics' do
      let(:first_post) { create(:post, topic: topic) }
      let(:second_post) { create(:post, topic: topic) }
      let(:other_topic_post) { create(:post, topic: other_topic) }

      before do
        first_post
        second_post
        other_topic_post
      end

      it { expect(records).to eq([ first_post, second_post ]) }

      it { expect(records).not_to include(other_topic_post) }

      it { expect(pagination_records).to eq([ first_post, second_post ]) }
    end

    context 'with a later page' do
      let(:page) { 2 }
      let(:per_page) { 2 }
      let(:posts) { create_list(:post, 3, topic: topic) }

      before { posts }

      it 'paginates records with offset and limit' do
        expect(records).to eq([ posts.third ])
      end

      it 'keeps pagination scope unpaginated' do
        expect(pagination_records).to eq(posts)
      end
    end

    context 'with serializer associations' do
      let(:post_record) { create(:post, topic: topic) }
      let(:poll) { create(:poll, pollable: post_record) }
      let(:poll_option) { create(:poll_option, poll: poll) }
      let(:poll_vote) { create(:poll_vote, poll: poll, poll_option: poll_option) }

      before do
        attach_avatar(post_record.user)
        attach_image(post_record)
        poll_vote
      end

      it 'preloads associations used by post serialization' do
        post = pagination_records.first

        expect(preloaded_post_associations(post)).to all(be_loaded)
      end

      it { expect(pagination_records.first.poll.poll_options).to include(poll_option) }

      it { expect(pagination_records.first.poll.poll_votes).to include(poll_vote) }
    end
  end

  def preloaded_post_associations(post)
    [
      post.association(:user),
      post.user.association(:avatar_attachment),
      post.user.avatar_attachment.association(:blob),
      post.association(:poll),
      post.poll.association(:poll_options),
      post.poll.association(:poll_votes),
      post.association(:images_attachments),
      post.images_attachments.first.association(:blob)
    ]
  end

  def attach_avatar(user)
    Rails.root.join('spec/fixtures/files/avatar.jpg').open do |file|
      user.avatar.attach(io: file, filename: 'avatar.jpg', content_type: 'image/jpeg')
    end
  end

  def attach_image(post)
    Rails.root.join('spec/fixtures/files/post-image.jpg').open do |file|
      post.images.attach(io: file, filename: 'post-image.jpg', content_type: 'image/jpeg')
    end
  end
end
