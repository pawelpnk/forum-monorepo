RSpec.describe LoungePosts::Replies::CreateService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        user: user,
        lounge_post_id: lounge_post.id,
        attributes: attributes,
        image_files: image_files
      ).call
    end

    let(:user) { create(:user) }
    let(:lounge_post) { create(:lounge_post) }
    let(:attributes) { { body: 'Reply from service spec' } }
    let(:image_files) { [ fixture_file_upload('post-image.jpg', 'image/jpeg') ] }
    let(:attach_images_service) { instance_double(Media::AttachImagesService, call: true) }

    before do
      allow(LoungePost).to receive(:find).with(lounge_post.id).and_return(lounge_post)
      allow(Media::AttachImagesService).to receive(:new).and_return(attach_images_service)
    end

    it 'finds the lounge post internally' do
      call_service

      expect(LoungePost).to have_received(:find).with(lounge_post.id)
    end

    it 'creates a reply scoped through the lounge post' do
      expect { call_service }.to change { lounge_post.lounge_replies.count }.by(1)

      expect(lounge_post.lounge_replies.last).to have_attributes(body: 'Reply from service spec')
    end

    it 'assigns the current user as the reply user' do
      expect(call_service.user).to eq(user)
    end

    it 'calls the image attachment service with the created reply and image files' do
      lounge_reply = call_service

      expect(Media::AttachImagesService).to have_received(:new).with(
        record: lounge_reply,
        files: image_files
      )
      expect(attach_images_service).to have_received(:call)
    end

    it 'returns the created lounge reply' do
      expect(call_service).to eq(LoungeReply.last)
    end

    it 'wraps reply creation and image attachment in a transaction' do
      allow(LoungeReply).to receive(:transaction).and_call_original

      call_service

      expect(LoungeReply).to have_received(:transaction).at_least(:once)
    end
  end
end
