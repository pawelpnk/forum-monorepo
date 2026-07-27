RSpec.describe Users::Reactions::UpdateValidator do
  describe '#call' do
    subject(:validate_reaction) do
      described_class.new(
        current_user: current_user,
        profile_user: profile_user
      ).call
    end

    let(:current_user) { instance_double(User) }
    let(:profile_user) { instance_double(User, reactable_by?: reactable) }
    let(:reactable) { true }

    it 'does not raise when profile user can be reacted to by current user' do
      expect { validate_reaction }.not_to raise_error
    end

    context 'when profile user cannot be reacted to by current user' do
      let(:reactable) { false }

      it 'raises forbidden error' do
        expect { validate_reaction }.to raise_error(ForbiddenError, 'You cannot react to yourself')
      end
    end
  end
end
