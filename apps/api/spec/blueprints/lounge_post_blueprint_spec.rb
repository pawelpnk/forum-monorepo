RSpec.describe LoungePostBlueprint do
  describe '.render_as_hash' do
    subject(:result) do
      described_class.render_as_hash(
        lounge_post,
        current_user: current_user,
        bookmarked_lounge_post_ids_by_current_user: bookmarked_lounge_post_ids_by_current_user,
        subscribed_lounge_post_ids_by_current_user: subscribed_lounge_post_ids_by_current_user,
        mentioned_users_by_lounge_post_id: mentioned_users_by_lounge_post_id
      ).deep_symbolize_keys
    end

    let(:current_user) { instance_double(User, id: 10) }
    let(:expected_keys) do
      %i[
        id body created_at author images poll can_edit can_delete
        reaction_score my_reaction can_react bookmarked can_bookmark
        subscribed can_subscribe can_report mentioned_users replies_count
      ]
    end
    let(:author) { instance_double(User, id: 20) }
    let(:poll) { instance_double(Poll) }
    let(:images) { instance_double(ActiveStorage::Attached::Many) }
    let(:created_at) { Time.zone.parse('2026-06-08 12:00:00') }
    let(:identity_payload) { { id: 20, username: 'author', role: 'member' } }
    let(:images_payload) { [ { url: '/image.jpg' } ] }
    let(:poll_payload) { { question: 'Question?', options: [] } }
    let(:fallback_mentioned_user) { instance_double(User, id: 30, username: 'mentioned_user') }
    let(:bookmarked_lounge_post_ids_by_current_user) { nil }
    let(:subscribed_lounge_post_ids_by_current_user) { nil }
    let(:mentioned_users_by_lounge_post_id) { nil }

    let(:lounge_post) do
      instance_double(
        LoungePost,
        id: 1,
        body: 'Hello @mentioned_user',
        created_at: created_at,
        user: author,
        images: images,
        poll: poll,
        editable_by?: true,
        deletable_by?: false,
        reaction_score: 3,
        reaction_for: 'like',
        reactable_by?: true,
        bookmarked_by?: false,
        bookmarkable_by?: true,
        subscribed_by?: false,
        subscribable_by?: true,
        reportable_by?: true,
        mentioned_users: [ fallback_mentioned_user ],
        lounge_replies_count: 4
      )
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


    it 'keeps the lounge post payload shape unchanged' do
      expect(result.keys).to match_array(expected_keys)
    end

    it 'renders base fields' do
      expect(result).to include(
        id: 1,
        body: 'Hello @mentioned_user',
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

    it 'renders permission flags' do  # rubocop:disable RSpec/ExampleLength
      expect(result).to include(
        can_edit: true,
        can_delete: false,
        can_react: true,
        can_bookmark: true,
        can_subscribe: true,
        can_report: true
      )
    end

    it 'renders reaction fields' do
      expect(result).to include(
        reaction_score: 3,
        my_reaction: 'like'
      )
    end

    it 'renders bookmark and subscription fallback state' do
      expect(result).to include(
        bookmarked: false,
        subscribed: false
      )
    end

    it 'renders mentioned users fallback payload' do
      expect(result[:mentioned_users]).to contain_exactly(
        {
          id: 30,
          username: 'mentioned_user'
        }
      )
    end

    it 'renders replies count' do
      expect(result[:replies_count]).to eq(4)
    end

    context 'with precomputed bookmark state' do
      let(:bookmarked_lounge_post_ids_by_current_user) { { 1 => true } }

      it 'uses precomputed bookmark state' do
        expect(result[:bookmarked]).to be(true)
      end
    end

    context 'with precomputed subscription state' do
      let(:subscribed_lounge_post_ids_by_current_user) { { 1 => true } }

      it 'uses precomputed subscription state' do
        expect(result[:subscribed]).to be(true)
      end
    end

    context 'with precomputed mentioned users' do
      let(:mentioned_users_by_lounge_post_id) do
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
