RSpec.describe Search::HitPayloadBuilder do
  describe '#call' do
    subject(:payload) { described_class.new(hit: hit).call }

    let(:body) { 'A useful Rails lounge note' }
    let(:source) do
      {
        'type' => 'lounge_post',
        'record_id' => 1,
        'title' => 'Lounge post by alice',
        'body' => body,
        'url' => '/lounge#lounge-post-1',
        'created_at' => '2026-05-10T12:00:00Z'
      }
    end
    let(:hit) { { '_source' => source } }
    let(:expected_payload) do
      {
        type: 'lounge_post',
        record_id: 1,
        title: 'Lounge post by alice',
        excerpt: body,
        url: '/lounge#lounge-post-1',
        created_at: '2026-05-10T12:00:00Z'
      }
    end

    it 'builds payload from string-keyed source' do
      expect(payload).to eq(expected_payload)
    end

    context 'with symbol-keyed _source' do
      let(:hit) { { _source: source } }

      it 'builds payload' do
        expect(payload).to eq(expected_payload)
      end
    end

    context 'with symbol source keys' do
      let(:source) do
        {
          type: 'topic',
          record_id: 2,
          title: 'Topic title',
          body: body,
          url: '/topics/2/posts',
          created_at: '2026-05-11T12:00:00Z'
        }
      end
      let(:expected_payload) do
        {
          type: 'topic',
          record_id: 2,
          title: 'Topic title',
          excerpt: body,
          url: '/topics/2/posts',
          created_at: '2026-05-11T12:00:00Z'
        }
      end

      it 'supports symbol source values' do
        expect(payload).to eq(expected_payload)
      end
    end

    context 'with long body' do
      let(:body) { 'a' * 200 }

      it 'truncates body to 160 characters for excerpt' do
        expect(payload[:excerpt]).to eq(body.truncate(160))
      end
    end

    context 'with blank body' do
      let(:body) { '' }

      it 'returns nil excerpt' do
        expect(payload[:excerpt]).to be_nil
      end
    end

    context 'without body' do
      before do
        source.delete('body')
      end

      it 'returns nil excerpt' do
        expect(payload[:excerpt]).to be_nil
      end
    end
  end
end
