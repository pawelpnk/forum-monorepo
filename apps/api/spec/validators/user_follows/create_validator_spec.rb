RSpec.describe UserFollows::CreateValidator do
  describe '#call' do
    subject(:validate_user_follow) do
      described_class.new(
        user: user,
        user_follow: user_follow
      ).call
    end

    let(:user) { instance_double(User) }
    let(:user_follow) { instance_double(UserFollow, new_record?: new_record) }
    let(:new_record) { true }

    before do
      allow(UserFollow).to receive(:limit_reached?).with(user).and_return(false)
    end

    context 'with an existing user follow' do
      let(:new_record) { false }

      it 'does not raise even if the limit is reached' do
        allow(UserFollow).to receive(:limit_reached?).with(user).and_return(true)

        expect { validate_user_follow }.not_to raise_error
      end
    end

    context 'with a new user follow' do
      it 'does not raise when the limit is not reached' do
        expect { validate_user_follow }.not_to raise_error
      end

      it 'raises forbidden error when the limit is reached' do
        allow(UserFollow).to receive(:limit_reached?).with(user).and_return(true)

        expect { validate_user_follow }.to raise_error(ForbiddenError, 'User follow limit reached')
      end
    end
  end
end
