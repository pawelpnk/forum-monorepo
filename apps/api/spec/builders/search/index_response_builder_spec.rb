RSpec.describe Search::IndexResponseBuilder do
  describe '#call' do
    subject(:build_response) { described_class.new(query: query, limit: limit).call }

    let(:query) { 'rails' }
    let(:limit) { '10' }
    let(:results) { [ { type: 'topic', record_id: 1 } ] }
    let(:hits) { [ { '_source' => { 'type' => 'topic', 'record_id' => 1 } } ] }
    let(:global_query) { instance_double(Search::GlobalQuery, call: hits) }
    let(:hit_payload_builder) { instance_double(Search::HitPayloadBuilder, call: results.first) }

    before do
      allow(Search::GlobalQuery).to receive(:new).and_return(global_query)
      allow(Search::HitPayloadBuilder).to receive(:new).and_return(hit_payload_builder)
    end

    it 'normalizes nil query to an empty string' do
      response = described_class.new(query: nil, limit: limit).call

      expect(response[:query]).to eq('')
    end

    it 'normalizes query with to_s' do
      response = described_class.new(query: :rails, limit: limit).call

      expect(response[:query]).to eq('rails')
    end

    it 'calls global search query with normalized query and limit' do
      build_response

      expect(Search::GlobalQuery).to have_received(:new).with(query: 'rails', limit: limit)
      expect(global_query).to have_received(:call)
    end

    it 'maps raw hits through hit payload builder' do
      build_response

      expect(Search::HitPayloadBuilder).to have_received(:new).with(hit: hits.first)
      expect(hit_payload_builder).to have_received(:call)
    end

    it 'returns query and results payload' do
      expect(build_response).to eq(query: 'rails', results: results)
    end
  end
end
