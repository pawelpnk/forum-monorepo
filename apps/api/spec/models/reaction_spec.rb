RSpec.describe Reaction, type: :model do
  let(:user) { create(:user) }
  let(:other_user) { create(:user) }
  let(:post_record) { create(:post) }
  let(:other_post) { create(:post) }
  let(:reactable_user) { create(:user) }

  it 'validates one reaction per user per reactable' do
    create(:reaction, user: user, reactable: post_record, kind: 'like')

    duplicate_reaction = build(:reaction, user: user, reactable: post_record, kind: 'dislike')

    expect(duplicate_reaction).not_to be_valid
  end

  it 'allows the same user to react to different posts' do
    create(:reaction, user: user, reactable: post_record, kind: 'like')

    reaction = build(:reaction, user: user, reactable: other_post, kind: 'dislike')

    expect(reaction).to be_valid
  end

  it 'allows different users to react to the same post' do
    create(:reaction, user: user, reactable: post_record, kind: 'like')

    reaction = build(:reaction, user: other_user, reactable: post_record, kind: 'dislike')

    expect(reaction).to be_valid
  end

  it 'supports like and dislike kinds' do
    expect(build(:reaction, kind: 'like')).to be_like
    expect(build(:reaction, kind: 'dislike')).to be_dislike
  end

  it 'allows reacting to a user reactable' do
    reaction = build(:reaction, user: user, reactable: reactable_user, kind: 'like')

    expect(reaction).to be_valid
  end
end
