RSpec.describe DemoEmails::IndexResponseBuilder do
  describe '#call' do
    subject(:build_response) do
      described_class.new(
        user: user,
        recipient_email: recipient_email,
        kind: kind,
        limit: limit
      ).call
    end

    let(:user) { create(:user) }
    let(:recipient_email) { 'reader@example.com' }
    let(:kind) { 'security_notice' }
    let(:limit) { '10' }
    let(:demo_emails) { [ instance_double(DemoEmail) ] }
    let(:serialized_emails) { [ { id: 1, subject: 'Security notice' } ] }
    let(:list_query) { instance_double(DemoEmails::ListQuery, call: demo_emails) }

    before do
      allow(DemoEmails::ListQuery).to receive(:new).and_return(list_query)
      allow(DemoEmailBlueprint).to receive(:render_as_hash).and_return(serialized_emails)
    end

    it 'calls the demo emails list query with user, recipient email, kind, and limit' do
      build_response

      expect_list_query_with_filters
      expect(list_query).to have_received(:call)
    end

    it 'serializes returned emails with DemoEmailBlueprint' do
      build_response

      expect(DemoEmailBlueprint).to have_received(:render_as_hash).with(demo_emails)
    end

    it 'returns payload with demo_emails key' do
      expect(build_response).to eq(demo_emails: serialized_emails)
    end

    def expect_list_query_with_filters
      expect(DemoEmails::ListQuery).to have_received(:new).with(
        user: user,
        recipient_email: recipient_email,
        kind: kind,
        limit: limit
      )
    end
  end
end
