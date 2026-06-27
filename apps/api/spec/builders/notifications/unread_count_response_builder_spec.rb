RSpec.describe Notifications::UnreadCountResponseBuilder do
  describe '#call' do
    subject(:build_response) { described_class.new(user: user).call }

    let(:user) { create(:user) }
    let(:unread_count_query) { instance_double(Notifications::UnreadCountQuery, call: 3) }

    before do
      allow(Notifications::UnreadCountQuery).to receive(:new).and_return(unread_count_query)
    end

    it 'calls the unread count query with user' do
      build_response

      expect(Notifications::UnreadCountQuery).to have_received(:new).with(user: user)
      expect(unread_count_query).to have_received(:call)
    end

    it 'returns unread count payload' do
      expect(build_response).to eq(unread_count: 3)
    end
  end
end
