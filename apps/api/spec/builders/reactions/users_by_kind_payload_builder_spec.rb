RSpec.describe Reactions::UsersByKindPayloadBuilder do
  describe '#call' do
    subject(:build_payload) { described_class.new(reactable: reactable, kind: kind).call }

    let(:reactable) { instance_double(Post) }
    let(:kind) { 'like' }
    let(:user_rows) { [ [ 1, 'alice' ], [ 2, 'bob' ] ] }
    let(:query) { instance_double(Reactions::UsersByKindQuery, call: user_rows) }

    before do
      allow(Reactions::UsersByKindQuery).to receive(:new).and_return(query)
    end

    it 'calls users by kind query with reactable and kind' do
      build_payload

      expect(Reactions::UsersByKindQuery).to have_received(:new).with(
        reactable: reactable,
        kind: kind
      )
      expect(query).to have_received(:call)
    end

    it 'maps returned rows into id and username hashes' do
      expect(build_payload).to eq([
        { id: 1, username: 'alice' },
        { id: 2, username: 'bob' }
      ])
    end
  end
end
