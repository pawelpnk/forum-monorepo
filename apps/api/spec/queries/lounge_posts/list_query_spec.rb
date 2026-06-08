RSpec.describe LoungePosts::ListQuery do
  describe '#call' do
    subject(:results) { described_class.new(before_id: before_id, limit: limit).call }

    let(:before_id) { nil }
    let(:limit) { 20 }

    context 'when posts have different timestamps' do
      let(:older_post) { create(:lounge_post, created_at: 1.day.from_now) }
      let(:newer_post) { create(:lounge_post, created_at: 2.days.from_now) }

      it 'returns lounge posts newest first' do
        older_post
        newer_post

        expect(results.first(2)).to eq([ newer_post, older_post ])
      end
    end

    context 'when posts have the same timestamp' do
      let(:timestamp) { 3.days.from_now }
      let(:first_post) { create(:lounge_post, created_at: timestamp) }
      let(:second_post) { create(:lounge_post, created_at: timestamp) }

      it 'orders by id descending' do
        first_post
        second_post

        expect(results.first(2)).to eq([ second_post, first_post ])
      end
    end

    context 'when other post records exist' do
      let(:lounge_post) { create(:lounge_post) }
      let(:forum_post) { create(:post) }

      it 'includes only LoungePost records' do
        lounge_post
        forum_post

        expect(results).to include(lounge_post)
        expect(results).not_to include(forum_post)
        expect(results).to all(be_a(LoungePost))
      end
    end

    context 'with limit' do
      let(:limit) { 1 }
      let(:older_post) { create(:lounge_post, created_at: 1.day.from_now) }
      let(:newer_post) { create(:lounge_post, created_at: 2.days.from_now) }

      it 'limits returned records' do
        older_post
        newer_post

        expect(results).to eq([ newer_post ])
      end
    end

    context 'with before_id' do
      let(:oldest_post) { create(:lounge_post) }
      let(:older_post) { create(:lounge_post) }
      let(:newer_post) { create(:lounge_post) }
      let(:before_id) { older_post.id }
      let(:limit) { 1 }

      it 'returns records older than the cursor' do
        oldest_post
        older_post
        newer_post

        expect(results).to eq([ oldest_post ])
      end
    end

    it 'preloads associations used by index serialization' do
      create(:reaction, reactable: lounge_post)

      result = results.first
      expect(result.association(:user)).to be_loaded
      expect(result.association(:reactions)).to be_loaded
      expect(result.association(:images_attachments)).to be_loaded
      expect(result.user.association(:avatar_attachment)).to be_loaded
    end

    def lounge_post
      @lounge_post ||= create(:lounge_post)
    end
  end
end
