RSpec.describe Posts::PageForPostQuery do
  describe '#call' do
    subject(:result) do
      described_class.new(post: post_record).call
    end

    let(:topic) { create(:topic) }

    it 'exposes only call publicly' do
      query = described_class.new(post: create(:post, topic: topic))

      expect(query.public_methods(false)).to contain_exactly(:call)
    end

    context 'when the post is on the first page' do
      let(:post_record) { create(:post, topic: topic) }

      it 'returns page 1' do
        expect(result).to eq(1)
      end
    end

    context 'when the post is on the second page' do
      let(:first_page_posts) { create_list(:post, Posts::PaginatedListQuery::DEFAULT_PER_PAGE, topic: topic) }
      let(:post_record) { create(:post, topic: topic) }

      it 'returns page 2' do
        first_page_posts

        expect(result).to eq(2)
      end
    end

    context 'with post ids in the same order as the posts index' do
      let(:first_post) { create(:post, topic: topic) }
      let(:second_post) { create(:post, topic: topic) }
      let(:post_record) { second_post }

      it 'uses ascending id position' do
        first_post

        expect(result).to eq(1)
      end
    end

    context 'with posts from another topic' do
      let(:other_topic) { create(:topic) }
      let(:other_topic_posts) { create_list(:post, Posts::PaginatedListQuery::DEFAULT_PER_PAGE, topic: other_topic) }
      let(:post_record) { create(:post, topic: topic) }

      it 'counts posts in the same topic only' do
        other_topic_posts

        expect(result).to eq(1)
      end
    end
  end
end
