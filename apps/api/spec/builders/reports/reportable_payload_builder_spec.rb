RSpec.describe Reports::ReportablePayloadBuilder do
  subject(:result) { described_class.new(report: report).call }

  let(:report) { create(:content_report, reportable: reportable) }
  let(:reportable) { create(:post, body: 'Reported body') }

  it 'uses live reportable payload' do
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
      expect(result).to include(url: "/lounge/posts/#{reportable.id}")
    end
  end

  context 'with lounge reply' do
    let(:reportable) { create(:lounge_reply) }

    it 'builds lounge reply url' do
      expect(result).to include(url: "/lounge/posts/#{reportable.lounge_post_id}#lounge-reply-#{reportable.id}")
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
        excerpt: 'Deleted content',
        deleted: true
      )
      expect(result.values_at(:body, :url, :author)).to eq([ nil, nil, nil ])
    end
  end

  context 'when deleted reportable has a snapshot' do
    let(:snapshot_author) do
      {
        'id' => reportable.user.id,
        'username' => reportable.user.username,
        'role' => reportable.user.role,
        'avatar_url' => nil,
        'online' => false
      }
    end
    let(:snapshot) do
      {
        'type' => 'Post',
        'id' => reportable.id,
        'body' => 'Original reported body',
        'created_at' => reportable.created_at.iso8601,
        'author' => snapshot_author
      }
    end

    before do
      report.update!(reportable_snapshot: snapshot)
      reportable.destroy!
      report.reload
    end

    it 'uses snapshot payload content' do
      expect(result).to include(
        type: 'Post',
        id: reportable.id,
        body: 'Original reported body',
        excerpt: 'Original reported body'
      )
    end

    it 'marks snapshot payload deleted without a url' do
      expect(result).to include(url: nil, deleted: true, author: snapshot_author)
    end
  end
end
