RSpec.describe DemoEmails::ShowResponseBuilder do
  describe '#call' do
    subject(:build_response) { described_class.new(user: user, id: id).call }

    let(:user) { create(:user) }
    let(:id) { '123' }
    let(:demo_email) { instance_double(DemoEmail) }
    let(:serialized_email) { { id: 123, subject: 'Security notice' } }
    let(:find_query) { instance_double(DemoEmails::FindQuery, call: demo_email) }

    before do
      allow(DemoEmails::FindQuery).to receive(:new).and_return(find_query)
      allow(DemoEmailBlueprint).to receive(:render_as_hash).and_return(serialized_email)
    end

    it 'calls the demo email find query with user and id' do
      build_response

      expect(DemoEmails::FindQuery).to have_received(:new).with(user: user, id: id)
      expect(find_query).to have_received(:call)
    end

    it 'serializes returned email with DemoEmailBlueprint' do
      build_response

      expect(DemoEmailBlueprint).to have_received(:render_as_hash).with(demo_email)
    end

    it 'returns payload with demo_email key' do
      expect(build_response).to eq(demo_email: serialized_email)
    end
  end
end
