RSpec.describe Reactions::UsersByKindQuery do
  describe '#call' do
    subject(:results) { described_class.new(reactable: reactable, kind: kind).call }

    let(:post_record) { create(:post) }
    let(:lounge_post) { create(:lounge_post) }
    let(:alice) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:bob) { create(:user, username: 'bob', email: 'bob@example.com') }
    let(:zoe) { create(:user, username: 'zoe', email: 'zoe@example.com') }
    let(:reactable) { post_record }
    let(:kind) { 'like' }

    context 'with a matching reaction' do
      let(:reaction) { create(:reaction, user: alice, reactable: post_record, kind: 'like') }

      it 'returns raw user rows for the selected kind' do
        reaction

        expect(results).to eq([ [ alice.id, 'alice' ] ])
      end
    end

    context 'with reactions of different kinds' do
      let(:like_reaction) { create(:reaction, user: alice, reactable: post_record, kind: 'like') }
      let(:dislike_reaction) { create(:reaction, :dislike, user: bob, reactable: post_record) }

      it 'does not return users from another reaction kind' do
        like_reaction
        dislike_reaction

        expect(results).to eq([ [ alice.id, 'alice' ] ])
      end
    end

    context 'with multiple matching reactions' do
      let(:zoe_reaction) { create(:reaction, user: zoe, reactable: post_record, kind: 'like') }
      let(:alice_reaction) { create(:reaction, user: alice, reactable: post_record, kind: 'like') }

      it 'orders users by username ascending' do
        zoe_reaction
        alice_reaction

        expect(results).to eq([
          [ alice.id, 'alice' ],
          [ zoe.id, 'zoe' ]
        ])
      end
    end

    context 'with a user that has private fields' do
      let(:reaction) { create(:reaction, user: alice, reactable: post_record, kind: 'like') }

      it 'does not return hashes' do
        reaction

        expect(results).to eq([ [ alice.id, 'alice' ] ])
        expect(results.first).not_to be_a(Hash)
      end

      it 'does not build response payload' do
        reaction

        expect(results).not_to include(hash_including(id: alice.id, username: 'alice'))
      end
    end

    context 'with another polymorphic reactable' do
      let(:reactable) { lounge_post }
      let(:reaction) { create(:reaction, user: bob, reactable: lounge_post, kind: 'like') }

      it 'returns users for that reactable' do
        reaction

        expect(results).to eq([ [ bob.id, 'bob' ] ])
      end
    end
  end
end
