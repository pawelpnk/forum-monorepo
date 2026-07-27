RSpec.describe Reports::DuplicateReportError do
  describe '#initialize' do
    subject(:error) { described_class.new(record: record) }

    let(:record) { build(:content_report) }

    it 'is a validation error' do
      expect(error).to be_a(ValidationError)
    end

    it 'uses the duplicate report message' do
      expect(error.message).to eq('You have already reported this content')
    end

    context 'when the record has errors' do
      before do
        record.errors.add(:reporter_id, 'has already reported this content')
      end

      it 'uses the record error details' do
        expect(error.details).to eq(record.errors.to_hash(true))
      end
    end

    context 'when the record has no errors' do
      it 'uses fallback details' do
        expect(error.details).to eq(
          reporter_id: [ 'Reporter has already reported this content' ]
        )
      end
    end
  end
end
