RSpec.describe ContentReport, type: :model do
  describe 'validations' do
    let(:report) { build(:content_report, reportable: reportable, reporter: reporter) }
    let(:reporter) { create(:user) }
    let(:reportable) { create(:post) }

    it 'is valid for a forum post' do
      expect(report).to be_valid
    end

    context 'with a lounge post' do
      let(:reportable) { create(:lounge_post) }

      it 'is valid' do
        expect(report).to be_valid
      end
    end

    context 'with a lounge reply' do
      let(:reportable) { create(:lounge_reply) }

      it 'is valid' do
        expect(report).to be_valid
      end
    end

    context 'with unsupported reportable type' do
      before do
        report.reportable_type = 'Topic'
      end

      it 'is invalid' do
        expect(report).not_to be_valid
        expect(report.errors[:reportable_type]).to be_present
      end
    end

    context 'when reporting own content' do
      let(:reportable) { create(:post, user: reporter) }

      it 'is invalid' do
        expect(report).not_to be_valid
        expect(report.errors[:reporter]).to include('cannot report their own content')
      end
    end

    context 'with a long reason' do
      before do
        report.reason = 'a' * 501
      end

      it 'is invalid' do
        expect(report).not_to be_valid
        expect(report.errors[:reason]).to be_present
      end
    end

    context 'when reporter already reported the same content' do
      let(:existing_report) { create(:content_report, reporter: reporter, reportable: reportable) }

      it 'is invalid' do
        existing_report

        expect(report).not_to be_valid
        expect(report.errors[:reporter_id]).to include('has already reported this content')
      end
    end

    context 'when another user reported the same content' do
      let(:existing_report) { create(:content_report, reportable: reportable) }

      it 'is valid' do
        existing_report

        expect(report).to be_valid
      end
    end

    context 'when reporter reports different content' do
      let(:other_post) { create(:post) }
      let(:existing_report) { create(:content_report, reporter: reporter, reportable: other_post) }

      it 'is valid' do
        existing_report

        expect(report).to be_valid
      end
    end
  end

  describe 'statuses' do
    let(:report) { create(:content_report) }

    it 'starts pending and can be reviewed' do
      expect(report).to be_pending

      report.reviewed!

      expect(report).to be_reviewed
    end
  end
end
