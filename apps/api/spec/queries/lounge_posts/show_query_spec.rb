RSpec.describe LoungePosts::ShowQuery do
  describe '#call' do
    subject(:call_query) { described_class.new(id: id).call }

    let(:id) { '123' }
    let(:lounge_post) { instance_double(LoungePost) }
    let(:relation) { instance_double(ActiveRecord::Relation, find: lounge_post) }

    before do
      allow(LoungePost).to receive(:includes).and_return(relation)
    end

    it 'finds lounge post by id' do
      call_query

      expect(relation).to have_received(:find).with(id)
    end

    it 'uses the expected preloads' do
      call_query

      expect_lounge_post_preloads
    end

    it 'returns the lounge post' do
      expect(call_query).to eq(lounge_post)
    end

    def expect_lounge_post_preloads
      expect(LoungePost).to have_received(:includes).with(
        :reactions,
        { user: { avatar_attachment: :blob } },
        { poll: [ :poll_options, :poll_votes ] },
        images_attachments: :blob
      )
    end
  end
end
