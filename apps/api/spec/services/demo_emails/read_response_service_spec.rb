RSpec.describe DemoEmails::ReadResponseService do
  describe '#call' do
    subject(:call_service) { described_class.new(user: user, id: id).call }

    let(:user) { create(:user) }
    let(:id) { '123' }
    let(:read_email) { instance_double(DemoEmail) }
    let(:serialized_email) { { id: 123, read_at: Time.current.iso8601 } }
    let(:mark_read_service) { instance_double(DemoEmails::MarkReadService, call: read_email) }

    before do
      allow(DemoEmails::MarkReadService).to receive(:new).and_return(mark_read_service)
      allow(DemoEmailBlueprint).to receive(:render_as_hash).and_return(serialized_email)
    end

    it 'calls the mark read service with user and id' do
      call_service

      expect(DemoEmails::MarkReadService).to have_received(:new).with(user: user, id: id)
      expect(mark_read_service).to have_received(:call)
    end

    it 'serializes returned read email with DemoEmailBlueprint' do
      call_service

      expect(DemoEmailBlueprint).to have_received(:render_as_hash).with(read_email)
    end

    it 'returns payload with demo_email key' do
      expect(call_service).to eq(demo_email: serialized_email)
    end
  end
end
