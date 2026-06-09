RSpec.describe PostBlueprint do
  describe '.render_as_hash' do
    subject(:result) do
      described_class.render_as_hash(
        post,
        current_user: current_user,
        reaction_scores_by_post_id: reaction_scores_by_post_id,
        current_user_reactions_by_post_id: current_user_reactions_by_post_id,
        bookmarked_post_ids_by_current_user: bookmarked_post_ids_by_current_user,
        mentioned_users_by_post_id: mentioned_users_by_post_id
      ).deep_symbolize_keys
    end

    let(:current_user) { instance_double(User, id: 10, admin?: false) }
    let(:author) { instance_double(User, id: 20) }
    let(:poll) { instance_double(Poll) }
    let(:images) { instance_double(ActiveStorage::Attached::Many) }
    let(:created_at) { Time.zone.parse('2026-06-08 12:00:00') }
    let(:identity_payload) { { id: 20, username: 'author', role: 'member' } }
    let(:images_payload) { [ { url: '/post-image.jpg' } ] }
    let(:poll_payload) { { question: 'Question?', options: [] } }
    let(:fallback_mentioned_user) { instance_double(User, id: 30, username: 'mentioned_user') }
    let(:reaction_scores_by_post_id) { nil }
    let(:current_user_reactions_by_post_id) { nil }
    let(:bookmarked_post_ids_by_current_user) { nil }
    let(:mentioned_users_by_post_id) { nil }

    let(:post) do
      instance_double(
        Post,
        id: 1,
        body: 'Hello @mentioned_user',
        topic_id: 2,
        user_id: 20,
        created_at: created_at,
        user: author,
        images: images,
        poll: poll,
        editable_by?: true,
        reaction_score: 3,
        reaction_for: 'like',
        reactable_by?: true,
        bookmarked_by?: false,
        bookmarkable_by?: true,
        reportable_by?: true,
        mentioned_users: [ fallback_mentioned_user ]
      )
    end

    let(:expected_keys) do
      %i[
        id body topic_id user_id created_at author images poll can_edit
        can_delete reaction_score my_reaction can_react bookmarked
        can_bookmark can_report mentioned_users
      ]
    end

    before do
      allow(Users::IdentityPayloadBuilder)
        .to receive(:new)
        .with(user: author)
        .and_return(instance_double(Users::IdentityPayloadBuilder, call: identity_payload))

      allow(Media::ImagePayloadBuilder)
        .to receive(:new)
        .with(attachments: images)
        .and_return(instance_double(Media::ImagePayloadBuilder, call: images_payload))

      allow(Polls::PayloadBuilder)
        .to receive(:new)
        .with(poll: poll, current_user: current_user)
        .and_return(instance_double(Polls::PayloadBuilder, call: poll_payload))
    end

    it 'keeps the post payload shape unchanged' do
      expect(result.keys).to match_array(expected_keys)
    end

    it 'renders base fields' do
      expect(result).to include(
        id: 1,
        body: 'Hello @mentioned_user',
        topic_id: 2,
        user_id: 20,
        created_at: created_at
      )
    end

    it 'renders author payload' do
      expect(result[:author]).to eq(identity_payload)
    end

    it 'renders images payload' do
      expect(result[:images]).to eq(images_payload)
    end

    it 'renders poll payload' do
      expect(result[:poll]).to eq(poll_payload)
    end

    it 'renders permission flags' do
      expect(result).to include(
        can_edit: true,
        can_delete: false,
        can_react: true,
        can_bookmark: true,
        can_report: true
      )
    end

    it 'renders reaction fallback fields' do
      expect(result).to include(
        reaction_score: 3,
        my_reaction: 'like'
      )
    end

    it 'renders bookmark fallback state' do
      expect(result[:bookmarked]).to be(false)
    end

    it 'renders mentioned users fallback payload' do
      expect(result[:mentioned_users]).to contain_exactly(
        {
          id: 30,
          username: 'mentioned_user'
        }
      )
    end

    context 'when current user is an admin' do
      let(:current_user) { instance_double(User, id: 10, admin?: true) }

      it 'allows delete' do
        expect(result[:can_delete]).to be(true)
      end
    end

    context 'with precomputed reaction score' do
      let(:reaction_scores_by_post_id) { { 1 => 9 } }

      it 'uses precomputed reaction score' do
        expect(result[:reaction_score]).to eq(9)
      end
    end

    context 'with precomputed current user reaction' do
      let(:current_user_reactions_by_post_id) { { 1 => 'dislike' } }

      it 'uses precomputed current user reaction' do
        expect(result[:my_reaction]).to eq('dislike')
      end
    end

    context 'with precomputed bookmark state' do
      let(:bookmarked_post_ids_by_current_user) { Set[1] }

      it 'uses precomputed bookmark state' do
        expect(result[:bookmarked]).to be(true)
      end
    end

    context 'with precomputed mentioned users' do
      let(:mentioned_users_by_post_id) do
        {
          1 => [
            {
              id: 40,
              username: 'context_user'
            }
          ]
        }
      end

      it 'uses precomputed mentioned users' do
        expect(result[:mentioned_users]).to contain_exactly(
          {
            id: 40,
            username: 'context_user'
          }
        )
      end
    end

    context 'without poll' do
      let(:poll) { nil }

      it 'renders nil poll' do
        expect(result[:poll]).to be_nil
      end
    end
  end
end
