RSpec.describe LoungePosts::CreateService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        current_user: current_user,
        attributes: attributes,
        poll_params: poll_params,
        image_files: image_files
      ).call
    end

    let(:current_user) { create(:user) }
    let(:attributes) { { body: 'Created lounge post' } }
    let(:poll_params) { { question: 'Choose?', options: %w[Yes No], duration: '1h' } }
    let(:image_files) { [ fixture_file_upload('post-image.jpg', 'image/jpeg') ] }
    let(:poll_service) { instance_double(Polls::CreateForPollableService, call: true) }
    let(:attach_images_service) { instance_double(Media::AttachImagesService, call: true) }

    before do
      allow(Polls::CreateForPollableService).to receive(:new).and_return(poll_service)
      allow(Media::AttachImagesService).to receive(:new).and_return(attach_images_service)
      allow(LoungePostBlueprint).to receive(:render_as_hash)
    end

    it 'raises ForbiddenError when subscription limit is reached' do
      allow(Subscription).to receive(:limit_reached?).with(current_user, 'LoungePost').and_return(true)

      expect { call_service }.to raise_error(
        ForbiddenError,
        'Subscription limit reached. Unfollow something before creating a new thread.'
      )
    end

    it 'creates lounge post through current user lounge posts' do
      expect { call_service }.to change { current_user.lounge_posts.count }.by(1)

      expect(current_user.lounge_posts.last).to have_attributes(body: 'Created lounge post')
    end

    it 'calls poll creation with lounge post and poll params' do
      lounge_post = call_service

      expect(Polls::CreateForPollableService).to have_received(:new).with(
        pollable: lounge_post,
        poll_params: poll_params
      )
      expect(poll_service).to have_received(:call)
    end

    it 'calls image attachment service with lounge post and image files' do
      lounge_post = call_service

      expect(Media::AttachImagesService).to have_received(:new).with(record: lounge_post, files: image_files)
      expect(attach_images_service).to have_received(:call)
    end

    it 'creates subscription for current user with subscribable lounge post and last seen at' do
      lounge_post = call_service
      subscription = current_user.subscriptions.find_by!(subscribable: lounge_post)

      expect(subscription.last_seen_at).to be_present
    end

    it 'returns lounge post' do
      expect(call_service).to eq(LoungePost.last)
    end

    it 'does not serialize lounge post' do
      call_service

      expect(LoungePostBlueprint).not_to have_received(:render_as_hash)
    end
  end
end
