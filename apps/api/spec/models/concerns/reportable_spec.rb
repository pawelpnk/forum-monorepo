RSpec.describe Reportable do
  describe '#reportable_by?' do
    subject(:result) { reportable.reportable_by?(candidate_user) }

    let(:reportable_class) do
      Class.new do
        include Reportable

        attr_reader :user_id

        def initialize(user_id:)
          @user_id = user_id
        end
      end
    end
    let(:author) { create(:user) }
    let(:other_user) { create(:user) }
    let(:reportable) { reportable_class.new(user_id: author.id) }
    let(:candidate_user) { other_user }

    context 'when user is nil' do
      let(:candidate_user) { nil }

      it 'returns false' do
        expect(result).to be(false)
      end
    end

    context 'when user is the author' do
      let(:candidate_user) { author }

      it 'returns false' do
        expect(result).to be(false)
      end
    end

    context 'when user is an authenticated non-author' do
      it 'returns true' do
        expect(result).to be(true)
      end
    end
  end
end
