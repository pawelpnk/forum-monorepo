RSpec.describe Users::Reactions::UpdateService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        current_user: current_user,
        username: profile_user.username,
        kind: kind
      ).call
    end

    let(:current_user) { create(:user) }
    let(:profile_user) { create(:user, username: 'alice') }
    let(:kind) { 'like' }
    let(:stats) { { topics_count: 1, posts_count: 2, posts_reaction_score: 3 } }
    let(:recent_topics) { [ { id: 1, title: 'Recent topic' } ] }
    let(:recent_posts) { [ { id: 2, excerpt: 'Recent post' } ] }
    let(:show_payload) do
      {
        user: profile_user,
        stats: stats,
        recent_topics: recent_topics,
        recent_posts: recent_posts
      }
    end
    let(:toggle_service) { instance_double(Reactions::ToggleService, call: true) }
    let(:show_payload_builder) { instance_double(Users::ShowPayloadBuilder, call: show_payload) }

    before do
      allow(User).to receive(:find_by!).with(username: profile_user.username).and_return(profile_user)
      allow(Reactions::ToggleService).to receive(:new).and_return(toggle_service)
      allow(Users::ShowPayloadBuilder).to receive(:new).and_return(show_payload_builder)
    end

    it 'finds profile user by username' do
      call_service

      expect(User).to have_received(:find_by!).with(username: profile_user.username)
    end

    context 'when username does not exist' do
      before do
        allow(User).to receive(:find_by!).with(username: profile_user.username).and_raise(ActiveRecord::RecordNotFound)
      end

      it 'raises record not found' do
        expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end

    it 'validates reaction authorization' do
      validator = instance_double(Users::Reactions::UpdateValidator, call: true)
      allow(Users::Reactions::UpdateValidator).to receive(:new).and_return(validator)

      call_service

      expect_update_validator_created
      expect(validator).to have_received(:call)
    end

    context 'when profile user cannot be reacted to by current user' do
      let(:current_user) { profile_user }

      it 'raises a forbidden error' do
        expect { call_service }.to raise_error(ForbiddenError, 'You cannot react to yourself')
      end
    end

    it 'calls the reaction toggle service' do
      call_service

      expect(Reactions::ToggleService).to have_received(:new).with(
        user: current_user,
        reactable: profile_user,
        kind: kind
      )
      expect(toggle_service).to have_received(:call)
    end

    it 'calls the show payload builder with username and current user' do
      call_service

      expect(Users::ShowPayloadBuilder).to have_received(:new).with(
        username: profile_user.username,
        current_user: current_user
      )
      expect(show_payload_builder).to have_received(:call)
    end

    it 'returns raw show payload' do
      expect(call_service).to eq(show_payload)
    end

    it 'does not render the public user blueprint' do
      allow(PublicUserBlueprint).to receive(:render_as_hash)

      call_service

      expect(PublicUserBlueprint).not_to have_received(:render_as_hash)
    end

    it 'does not reload profile user' do
      allow(profile_user).to receive(:reload).and_call_original

      call_service

      expect(profile_user).not_to have_received(:reload)
    end

    def expect_update_validator_created
      expect(Users::Reactions::UpdateValidator).to have_received(:new).with(
        current_user: current_user,
        profile_user: profile_user
      )
    end
  end
end
