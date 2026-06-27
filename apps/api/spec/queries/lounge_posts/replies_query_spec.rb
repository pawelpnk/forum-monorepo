RSpec.describe LoungePosts::RepliesQuery do
  describe '#call' do
    subject(:results) { described_class.new(lounge_post_id: lounge_post.id).call }

    let(:lounge_post) { create(:lounge_post) }
    let(:other_lounge_post) { create(:lounge_post) }
    let(:author) { create(:user) }

    it 'finds the lounge post internally by id' do
      allow(LoungePost).to receive(:find).and_call_original

      results

      expect(LoungePost).to have_received(:find).with(lounge_post.id)
    end

    context 'when replies exist for multiple lounge posts' do
      let(:selected_reply) { create(:lounge_reply, lounge_post: lounge_post, user: author) }
      let(:other_reply) { create(:lounge_reply, lounge_post: other_lounge_post, user: author) }

      it 'returns replies for the given lounge post only' do
        selected_reply
        other_reply

        expect(results).to eq([ selected_reply ])
      end
    end

    context 'when replies have different timestamps' do
      let(:second_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: 5.minutes.ago) }
      let(:first_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: 10.minutes.ago) }

      it 'orders by created_at ascending' do
        second_reply
        first_reply

        expect(results).to eq([ first_reply, second_reply ])
      end
    end

    context 'when replies have the same timestamp' do
      let(:timestamp) { Time.zone.parse('2026-05-10 10:00:00') }
      let(:first_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: timestamp) }
      let(:second_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: timestamp) }

      it 'orders by id ascending' do
        first_reply
        second_reply

        expect(results).to eq([ first_reply, second_reply ])
      end
    end

    context 'when only another lounge post has replies' do
      let(:other_reply) { create(:lounge_reply, lounge_post: other_lounge_post, user: author) }

      it 'does not return replies from another lounge post' do
        other_reply

        expect(results).to be_empty
      end
    end

    it 'preloads associations used by reply serialization' do
      reply = create(:lounge_reply, lounge_post: lounge_post, user: author)
      attach_avatar(author)
      attach_image(reply)
      create(:reaction, reactable: reply, user: create(:user))

      result = results.first

      expect(preloaded_reply_associations(result)).to all(be_loaded)
    end
  end

  def preloaded_reply_associations(reply)
    [
      reply.association(:user),
      reply.user.association(:avatar_attachment),
      reply.user.avatar_attachment.association(:blob),
      reply.association(:reactions),
      reply.association(:images_attachments),
      reply.images_attachments.first.association(:blob)
    ]
  end

  def attach_avatar(user)
    Rails.root.join('spec/fixtures/files/avatar.jpg').open do |file|
      user.avatar.attach(io: file, filename: 'avatar.jpg', content_type: 'image/jpeg')
    end
  end

  def attach_image(reply)
    Rails.root.join('spec/fixtures/files/post-image.jpg').open do |file|
      reply.images.attach(io: file, filename: 'post-image.jpg', content_type: 'image/jpeg')
    end
  end
end
