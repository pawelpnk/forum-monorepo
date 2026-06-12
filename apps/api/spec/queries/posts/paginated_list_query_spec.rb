RSpec.describe Posts::PaginatedListQuery do
  describe '#call' do
    subject(:result) { described_class.new(topic: topic, page: page, per_page: per_page).call.to_a }

    let(:topic) { create(:topic) }
    let(:other_topic) { create(:topic) }
    let(:page) { 1 }
    let(:per_page) { described_class::DEFAULT_PER_PAGE }

    context 'when topic has no posts' do
      it { expect(result).to be_empty }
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

      it { expect(result).to eq([ first_post, second_post ]) }

      it { expect(result).not_to include(other_topic_post) }
    end

    context 'with a later page' do
      let(:page) { 2 }
      let(:per_page) { 2 }
      let(:posts) { create_list(:post, 3, topic: topic) }

      before { posts }

      it { expect(result).to eq([ posts.third ]) }
    end

    context 'with serializer associations' do
      let(:post_record) { create(:post, topic: topic) }
      let(:poll) { create(:poll, pollable: post_record) }
      let(:poll_option) { create(:poll_option, poll: poll) }

      before { poll_option }

      it { expect(result.first.association(:user)).to be_loaded }

      it { expect(result.first.association(:poll)).to be_loaded }

      it { expect(result.first.poll.association(:poll_options)).to be_loaded }

      it { expect(result.first.poll.poll_options).to include(poll_option) }
    end
  end
end
