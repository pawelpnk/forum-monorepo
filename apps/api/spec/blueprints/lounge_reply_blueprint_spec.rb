RSpec.describe LoungeReplyBlueprint do
  describe '.render_as_hash' do
    subject(:result) do
      described_class.render_as_hash(
        lounge_reply,
        current_user: current_user,
        bookmarked_lounge_reply_ids_by_current_user: bookmarked_lounge_reply_ids_by_current_user,
        mentioned_users_by_lounge_reply_id: mentioned_users_by_lounge_reply_id
      ).deep_symbolize_keys
    end

    let(:current_user) { instance_double(User, id: 10) }
    let(:bookmarked_lounge_reply_ids_by_current_user) { nil }
    let(:mentioned_users_by_lounge_reply_id) { nil }
    let(:author) { instance_double(User, id: 20) }
    let(:images) { instance_double(ActiveStorage::Attached::Many) }
    let(:created_at) { Time.zone.parse('2026-06-08 12:00:00') }

    let(:identity_payload) do
      {
        id: 20,
        username: 'author',
        role: 'member'
      }
    end

    let(:images_payload) do
      [
        {
          url: '/reply-image.jpg'
        }
      ]
    end

    let(:mentioned_user) do
      instance_double(
        User,
        id: 30,
        username: 'mentioned_user'
      )
    end

    let(:lounge_reply) do
      instance_double(
        LoungeReply,
        id: 1,
        lounge_post_id: 2,
        body: 'Hello @mentioned_user',
        created_at: created_at,
        user: author,
        images: images,
        editable_by?: true,
        deletable_by?: false,
        reaction_score: 3,
        reaction_for: 'like',
        reactable_by?: true,
        bookmarked_by?: false,
        bookmarkable_by?: true,
        reportable_by?: true,
        mentioned_users: [ mentioned_user ]
      )
    end

    let(:expected_keys) do
      %i[
        id lounge_post_id body created_at author images
        can_edit can_delete reaction_score my_reaction
        can_react bookmarked can_bookmark can_report
        mentioned_users
      ]
    end

    before do
      allow(Users::IdentityPayloadBuilder)
        .to receive(:new)
        .with(user: author)
        .and_return(
          instance_double(
            Users::IdentityPayloadBuilder,
            call: identity_payload
          )
        )

      allow(Media::ImagePayloadBuilder)
        .to receive(:new)
        .with(attachments: images)
        .and_return(
          instance_double(
            Media::ImagePayloadBuilder,
            call: images_payload
          )
        )
    end

    it 'keeps the lounge reply payload shape unchanged' do
      expect(result.keys).to match_array(expected_keys)
    end

    it 'renders base fields' do
      expect(result).to include(
        id: 1,
        lounge_post_id: 2,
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

    it 'renders permission flags' do
      expect(result).to include(
        can_edit: true,
        can_delete: false,
        can_react: true,
        can_bookmark: true,
        can_report: true
      )
    end

    it 'renders reaction fields' do
      expect(result).to include(
        reaction_score: 3,
        my_reaction: 'like'
      )
    end

    it 'renders bookmark state' do
      expect(result[:bookmarked]).to be(false)
    end

    context 'with precomputed bookmark state' do
      let(:bookmarked_lounge_reply_ids_by_current_user) { { 1 => true } }

      it 'uses precomputed bookmark state' do
        expect(result[:bookmarked]).to be(true)
      end
    end

    it 'renders mentioned users' do
      expect(result[:mentioned_users]).to contain_exactly(
        {
          id: 30,
          username: 'mentioned_user'
        }
      )
    end

    context 'with precomputed mentioned users' do
      let(:mentioned_users_by_lounge_reply_id) do
        {
          1 => [
            {
              id: 40,
              username: 'context_reply_user'
            }
          ]
        }
      end

      it 'uses precomputed mentioned users' do
        expect(result[:mentioned_users]).to contain_exactly(
          {
            id: 40,
            username: 'context_reply_user'
          }
        )
      end
    end
  end
end
