RSpec.describe UserFollows::IndexResponseBuilder do
  describe '#call' do
    subject(:build_response) { described_class.new(user: user).call }

    let(:user) { create(:user) }
    let(:first_follow) { instance_double(UserFollow) }
    let(:second_follow) { instance_double(UserFollow) }
    let(:follows) { [ first_follow, second_follow ] }
    let(:list_query) { instance_double(UserFollows::ListQuery, call: follows) }
    let(:first_item_builder) { instance_double(UserFollows::ItemBuilder, call: first_user_payload) }
    let(:second_item_builder) { instance_double(UserFollows::ItemBuilder, call: second_user_payload) }
    let(:first_user_payload) { { id: 1, username: 'alice' } }
    let(:second_user_payload) { { id: 2, username: 'bob' } }

    before do
      allow(UserFollows::ListQuery).to receive(:new).and_return(list_query)
      allow(UserFollows::ItemBuilder).to receive(:new).with(user_follow: first_follow).and_return(first_item_builder)
      allow(UserFollows::ItemBuilder).to receive(:new).with(user_follow: second_follow).and_return(second_item_builder)
    end

    it 'calls the list query with user' do
      build_response

      expect(UserFollows::ListQuery).to have_received(:new).with(user: user)
      expect(list_query).to have_received(:call)
    end

    it 'builds each follow with item builder' do
      build_response

      expect(UserFollows::ItemBuilder).to have_received(:new).with(user_follow: first_follow)
      expect(UserFollows::ItemBuilder).to have_received(:new).with(user_follow: second_follow)
      expect(first_item_builder).to have_received(:call)
      expect(second_item_builder).to have_received(:call)
    end

    it 'returns users payload' do
      expect(build_response).to eq(
        users: [
          first_user_payload,
          second_user_payload
        ]
      )
    end
  end
end
