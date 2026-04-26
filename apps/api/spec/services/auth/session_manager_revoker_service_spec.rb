require 'rails_helper'

RSpec.describe Auth::SessionManagerRevokerService do
  describe '#call' do
    subject(:call_service) { described_class.new(user_session).call }

    let(:user_session) { create(:user_session) }


    it 'sets revoked_at' do
      call_service

      expect(user_session.reload.revoked_at).to be_present
    end

    it 'can be called more than once' do
      call_service

      expect { described_class.new(user_session).call }.not_to raise_error
      expect(user_session.reload.revoked_at).to be_present
    end
  end
end
