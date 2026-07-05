RSpec.describe UserFollows::CreateTargetValidator do
  describe '#call' do
    subject(:validate_target) do
      described_class.new(
        user: user,
        followed: followed
      ).call
    end

    let(:user) { instance_double(User, id: 1) }
    let(:followed) { instance_double(User, id: 2) }

    it 'does not raise when user and followed are different users' do
      expect { validate_target }.not_to raise_error
    end

    context 'when user and followed have the same id' do
      let(:followed) { instance_double(User, id: user.id) }

      it 'raises forbidden error' do
        expect { validate_target }.to raise_error(ForbiddenError, 'You cannot follow yourself')
      end
    end
  end
end
