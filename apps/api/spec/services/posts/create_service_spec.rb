RSpec.describe Posts::CreateService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        user: user,
        topic_id: topic.id,
        attributes: attributes,
        poll_params: poll_params,
        image_files: image_files
      ).call
    end

    let(:user) { create(:user) }
    let(:topic) { create(:topic) }
    let(:attributes) { { body: 'Post from service spec' } }
    let(:poll_params) { { question: 'Favorite framework?', options: [ 'Rails', 'Hanami' ] } }
    let(:image_files) { [ fixture_file_upload('post-image.jpg', 'image/jpeg') ] }
    let(:poll_service) { instance_double(Polls::CreateForPollableService, call: true) }
    let(:attach_images_service) { instance_double(Media::AttachImagesService, call: true) }

    before do
      allow(Topic).to receive(:find).with(topic.id).and_return(topic)
      allow(Polls::CreateForPollableService).to receive(:new).and_return(poll_service)
      allow(Media::AttachImagesService).to receive(:new).and_return(attach_images_service)
    end

    it 'finds the topic internally' do
      call_service

      expect(Topic).to have_received(:find).with(topic.id)
    end

    it 'creates a post scoped through the topic' do
      expect { call_service }.to change { topic.posts.count }.by(1)

      expect(topic.posts.last).to have_attributes(body: 'Post from service spec')
    end

    it 'assigns the current user as the post user' do
      expect(call_service.user).to eq(user)
    end

    it 'calls the poll creation service with the created post and poll params' do
      post = call_service

      expect(Polls::CreateForPollableService).to have_received(:new).with(
        pollable: post,
        poll_params: poll_params
      )
      expect(poll_service).to have_received(:call)
    end

    it 'calls the image attachment service with the created post and image files' do
      post = call_service

      expect(Media::AttachImagesService).to have_received(:new).with(
        record: post,
        files: image_files
      )
      expect(attach_images_service).to have_received(:call)
    end

    it 'returns the created post' do
      expect(call_service).to eq(Post.last)
    end

    it 'wraps post creation, poll creation, and image attachment in a transaction' do
      allow(Post).to receive(:transaction).and_call_original

      call_service

      expect(Post).to have_received(:transaction).at_least(:once)
    end
  end
end
