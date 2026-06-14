RSpec.describe Reports::ReportableSnapshotBuilder do
  describe '#call' do
    subject(:snapshot) { described_class.new(reportable: reportable).call }

    let(:author) { create(:user, username: 'reported_author') }
    let(:topic) { create(:topic) }
    let(:reportable) do
      create(
        :post,
        topic: topic,
        user: author,
        body: 'Reported content body'
      )
    end

    it 'returns reportable identity and content' do
      expect(snapshot).to include(
        type: 'Post',
        id: reportable.id,
        body: 'Reported content body',
        created_at: reportable.created_at.iso8601
      )
    end

    it 'returns author identity payload' do
      expect(snapshot[:author]).to include(
        id: author.id,
        username: 'reported_author',
        role: author.role
      )
    end
  end
end
