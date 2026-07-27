RSpec.describe Reports::CreateValidator do
  describe '#call' do
    subject(:validate_report) do
      described_class.new(
        reporter: reporter,
        reportable: reportable
      ).call
    end

    let(:reporter) { Struct.new(:id).new(1) }
    let(:reportable) { Struct.new(:user_id).new(2) }

    it 'does not raise when reporter is not the owner of reportable' do
      expect { validate_report }.not_to raise_error
    end

    context 'when reporter owns the reportable' do
      let(:reportable) { Struct.new(:user_id).new(reporter.id) }

      it 'raises forbidden error' do
        expect { validate_report }.to raise_error(ForbiddenError, 'You cannot report your own content')
      end
    end
  end
end
