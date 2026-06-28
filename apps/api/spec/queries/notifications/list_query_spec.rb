RSpec.describe Notifications::ListQuery do
  describe '#call' do
    subject(:query_result) { query.call }

    let(:query) do
      described_class.new(
        user: user,
        before_id: before_id,
        limit: limit,
        include_chat: include_chat
      )
    end
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:actor) { create(:user) }
    let(:before_id) { nil }
    let(:limit) { 20 }
    let(:include_chat) { false }
    let(:records) { query_result[:records].to_a }
    let(:pagination_records) { query_result[:pagination_scope].to_a }

    it 'exposes only call publicly' do
      expect(query.public_methods(false)).to contain_exactly(:call)
    end

    it 'returns records and pagination scope' do
      expect(query_result.keys).to contain_exactly(:records, :pagination_scope)
    end

    context 'with regular and chat notifications' do
      let(:regular_notification) { create(:notification, recipient: user, actor: actor) }
      let(:message_notification) { create(:notification, :message, recipient: user, actor: actor) }
      let(:content_report_notification) do
        create(:notification, recipient: user, actor: actor, kind: 'content_report')
      end
      let(:admin_report_notification) do
        create(:notification, recipient: user, actor: actor, metadata: { target_type: 'admin_report' })
      end
      let(:other_user_notification) { create(:notification, recipient: other_user, actor: actor) }

      before do
        regular_notification
        message_notification
        content_report_notification
        admin_report_notification
        other_user_notification
      end

      it { expect(records).to contain_exactly(regular_notification) }

      it { expect(records).not_to include(message_notification) }

      it { expect(records).not_to include(content_report_notification) }

      it { expect(records).not_to include(admin_report_notification) }

      it { expect(records).not_to include(other_user_notification) }

      it { expect(pagination_records).to contain_exactly(regular_notification) }
    end

    context 'when chat notifications are included' do
      let(:include_chat) { true }
      let(:regular_notification) { create(:notification, recipient: user, actor: actor) }
      let(:message_notification) { create(:notification, :message, recipient: user, actor: actor) }
      let(:content_report_notification) do
        create(:notification, recipient: user, actor: actor, kind: 'content_report')
      end

      before do
        regular_notification
        message_notification
        content_report_notification
      end

      it { expect(records).to contain_exactly(regular_notification, message_notification, content_report_notification) }

      it { expect(pagination_records).to contain_exactly(regular_notification, message_notification, content_report_notification) }
    end

    context 'with notifications created at different times' do
      let(:older_notification) { create(:notification, recipient: user, actor: actor, created_at: 2.hours.ago) }
      let(:newer_notification) { create(:notification, recipient: user, actor: actor, created_at: 1.hour.ago) }

      before do
        older_notification
        newer_notification
      end

      it { expect(records).to eq([ newer_notification, older_notification ]) }
    end

    context 'with notifications created at the same time' do
      let(:timestamp) { Time.current }
      let(:first_notification) { create(:notification, recipient: user, actor: actor, created_at: timestamp) }
      let(:second_notification) { create(:notification, recipient: user, actor: actor, created_at: timestamp) }

      before do
        first_notification
        second_notification
      end

      it { expect(records).to eq([ second_notification, first_notification ]) }
    end

    context 'with limit' do
      let(:limit) { 1 }
      let(:older_notification) { create(:notification, recipient: user, actor: actor, created_at: 2.hours.ago) }
      let(:newer_notification) { create(:notification, recipient: user, actor: actor, created_at: 1.hour.ago) }

      before do
        older_notification
        newer_notification
      end

      it { expect(records).to eq([ newer_notification ]) }

      it { expect(records).not_to include(older_notification) }

      it { expect(pagination_records).to eq([ newer_notification, older_notification ]) }
    end

    context 'with before_id' do
      let(:before_id) { middle_notification.id }
      let(:oldest_notification) { create(:notification, recipient: user, actor: actor, created_at: 3.hours.ago) }
      let(:middle_notification) { create(:notification, recipient: user, actor: actor, created_at: 2.hours.ago) }
      let(:newest_notification) { create(:notification, recipient: user, actor: actor, created_at: 1.hour.ago) }

      before do
        oldest_notification
        middle_notification
        newest_notification
      end

      it { expect(records).to eq([ oldest_notification ]) }

      it { expect(records).not_to include(newest_notification) }

      it { expect(pagination_records).to eq([ oldest_notification ]) }
    end

    context 'with actor associations' do
      let(:notification) { create(:notification, recipient: user, actor: actor) }

      before { notification }

      it { expect(records).to eq([ notification ]) }

      it { expect(records.first.association(:actor)).to be_loaded }
    end
  end
end
