RSpec.describe Posts::PageForPostQuery do
  describe '#call' do
    subject(:result) do
      described_class.new(post: post_record, per_page: per_page).call
    end

    let(:topic) { create(:topic) }
    let(:per_page) { 2 }

    context 'when the post is on the first page' do
      let(:post_record) { create(:post, topic: topic) }

      it 'returns page 1' do
        expect(result).to eq(1)
      end
    end

    context 'when the post is on the second page' do
      let(:first_page_posts) { create_list(:post, 2, topic: topic) }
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

    context 'with a different per page value' do
      let(:per_page) { 3 }
      let(:previous_posts) { create_list(:post, 3, topic: topic) }
      let(:post_record) { create(:post, topic: topic) }

      it 'respects per_page' do
        previous_posts

        expect(result).to eq(2)
      end
    end
  end
end
