RSpec.describe PollOption, type: :model do
  describe 'validations' do
    subject(:poll_option) { build(:poll_option, body: body, position: position) }

    let(:body) { 'Polls' }
    let(:position) { 0 }

    it 'is valid with body and position' do
      expect(poll_option).to be_valid
    end

    context 'when body is blank' do
      let(:body) { '' }

      it 'is invalid' do
        expect(poll_option).not_to be_valid
        expect(poll_option.errors[:body]).to include("can't be blank")
      end
    end

    context 'when position is missing' do
      let(:position) { nil }

      it 'is invalid' do
        expect(poll_option).not_to be_valid
        expect(poll_option.errors[:position]).to include("can't be blank")
      end
    end
  end
end
