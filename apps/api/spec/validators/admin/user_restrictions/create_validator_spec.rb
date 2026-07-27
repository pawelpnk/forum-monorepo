RSpec.describe Admin::UserRestrictions::CreateValidator do
  describe '#call' do
    subject(:result) do
      described_class.new(
        moderator: moderator,
        user: user,
        duration: duration
      ).call
    end

    let(:moderator) { create(:user, :admin) }
    let(:user) { create(:user) }
    let(:duration) { nil }

    it 'allows a moderator restricting another user with blank duration' do
      expect { result }.not_to raise_error
    end

    context 'with a permanent duration' do
      let(:duration) { 'permanent' }

      it 'does not raise' do
        expect { result }.not_to raise_error
      end
    end

    context 'with known duration options' do
      it 'does not raise' do
        Admin::UserRestrictions::CreateService::DURATION_OPTIONS.each_key do |known_duration|
          expect_known_duration_to_be_valid(known_duration)
        end
      end
    end

    context 'when the moderator restricts themselves' do
      let(:user) { moderator }

      it 'raises a forbidden error' do
        expect { result }.to raise_error(ForbiddenError, 'You cannot restrict yourself')
      end
    end

    context 'with an unknown duration' do
      let(:duration) { 'forever-ish' }

      it 'raises a validation error with duration details' do
        expect { result }.to raise_error(
          ValidationError,
          'User restriction is invalid'
        ) do |error|
          expect(error.details).to eq(duration: [ 'is invalid' ])
        end
      end
    end

    def expect_known_duration_to_be_valid(known_duration)
      expect do
        described_class.new(
          moderator: moderator,
          user: user,
          duration: known_duration
        ).call
      end.not_to raise_error
    end
  end
end
