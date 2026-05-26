RSpec.describe Reports::ReportablePayloadBuilder do
  subject(:result) { described_class.new(report: report).call }

  let(:report) { create(:content_report, reportable: reportable) }
  let(:reportable) { create(:post, body: 'Reported body') }

  it 'builds post reportable payload' do
    expect(result).to include(
      type: 'Post',
      id: reportable.id,
      body: 'Reported body',
      url: "/topics/#{reportable.topic_id}/posts?page=1#post-#{reportable.id}",
      deleted: false
    )
  end

  it 'builds author payload' do
    expect(result[:author]).to include(
      id: reportable.user.id,
      username: reportable.user.username,
      role: reportable.user.role
    )
  end

  context 'with lounge post' do
    let(:reportable) { create(:lounge_post) }

    it 'builds lounge post url' do
      expect(result).to include(url: "/lounge#lounge-post-#{reportable.id}")
    end
  end

  context 'with lounge reply' do
    let(:reportable) { create(:lounge_reply) }

    it 'builds lounge reply url' do
      expect(result).to include(url: "/lounge#lounge-reply-#{reportable.id}")
    end
  end

  context 'when reportable is deleted' do
    before do
      reportable.destroy!
    end

    it 'builds deleted payload' do
      expect(result).to include(
        type: 'Post',
        id: reportable.id,
        deleted: true
      )
      expect(result.values_at(:body, :url, :author)).to eq([ nil, nil, nil ])
    end
  end
end
