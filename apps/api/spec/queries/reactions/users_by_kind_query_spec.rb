RSpec.describe Reactions::UsersByKindQuery do
  describe '#call' do
    let(:post_record) { create(:post) }
    let(:lounge_post) { create(:lounge_post) }
    let(:alice) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:bob) { create(:user, username: 'bob', email: 'bob@example.com') }
    let(:zoe) { create(:user, username: 'zoe', email: 'zoe@example.com') }

    it 'returns users for the selected kind' do
      create(:reaction, user: alice, reactable: post_record, kind: 'like')

      results = described_class.new(reactable: post_record, kind: 'like').call

      expect(results).to eq([ { id: alice.id, username: 'alice' } ])
    end

    it 'does not return users from another reaction kind' do
      create(:reaction, user: alice, reactable: post_record, kind: 'like')
      create(:reaction, :dislike, user: bob, reactable: post_record)

      results = described_class.new(reactable: post_record, kind: 'like').call

      expect(results).to eq([ { id: alice.id, username: 'alice' } ])
    end

    it 'orders users by username ascending' do
      create(:reaction, user: zoe, reactable: post_record, kind: 'like')
      create(:reaction, user: alice, reactable: post_record, kind: 'like')

      results = described_class.new(reactable: post_record, kind: 'like').call

      expect(results).to eq([
        { id: alice.id, username: 'alice' },
        { id: zoe.id, username: 'zoe' }
      ])
    end

    it 'returns only id and username' do
      create(:reaction, user: alice, reactable: post_record, kind: 'like')

      results = described_class.new(reactable: post_record, kind: 'like').call

      expect(results.first.keys).to eq([ :id, :username ])
      expect(results.first).not_to have_key(:email)
    end

    it 'works with another polymorphic reactable' do
      create(:reaction, user: bob, reactable: lounge_post, kind: 'like')

      results = described_class.new(reactable: lounge_post, kind: 'like').call

      expect(results).to eq([ { id: bob.id, username: 'bob' } ])
    end
  end
end
