RSpec.describe Notifications::RegularUnreadQuery do
  describe '#call' do
    subject(:result) { query.call }

    let(:query) { described_class.new(user: user) }
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:actor) { create(:user) }
    let(:regular_notification) { create(:notification, recipient: user, actor: actor, read_at: nil) }

    context 'with unread regular notifications' do
      it 'returns unread regular notifications' do
        regular_notification

        expect(result).to include(regular_notification)
      end
    end

    context 'with read notifications' do
      let(:read_notification) { create(:notification, recipient: user, actor: actor, read_at: 1.minute.ago) }

      it 'excludes read notifications' do
        regular_notification
        read_notification

        expect(result).to include(regular_notification)
        expect(result).not_to include(read_notification)
      end
    end

    context 'with message notifications' do
      let(:message_notification) { create(:notification, :message, recipient: user, actor: actor, read_at: nil) }

      it 'excludes kind message' do
        regular_notification
        message_notification

        expect(result).to include(regular_notification)
        expect(result).not_to include(message_notification)
      end
    end

    context 'with content report notifications' do
      let(:content_report_notification) do
        create(:notification, recipient: user, actor: actor, kind: 'content_report', read_at: nil)
      end

      it 'excludes kind content_report' do
        regular_notification
        content_report_notification

        expect(result).to include(regular_notification)
        expect(result).not_to include(content_report_notification)
      end
    end

    context 'with conversation target notifications' do
      let(:conversation_notification) do
        create(:notification, recipient: user, actor: actor, metadata: { target_type: 'conversation' }, read_at: nil)
      end

      it 'excludes metadata target_type conversation' do
        regular_notification
        conversation_notification

        expect(result).to include(regular_notification)
        expect(result).not_to include(conversation_notification)
      end
    end

    context 'with admin report target notifications' do
      let(:admin_report_notification) do
        create(:notification, recipient: user, actor: actor, metadata: { target_type: 'admin_report' }, read_at: nil)
      end

      it 'excludes metadata target_type admin_report' do
        regular_notification
        admin_report_notification

        expect(result).to include(regular_notification)
        expect(result).not_to include(admin_report_notification)
      end
    end

    context 'with nil target_type metadata' do
      let(:nil_target_notification) do
        create(:notification, recipient: user, actor: actor, metadata: { target_type: nil }, read_at: nil)
      end

      it 'includes notification when metadata target_type is nil' do
        nil_target_notification

        expect(result).to include(nil_target_notification)
      end
    end

    context 'with notifications for another user' do
      let(:other_user_notification) { create(:notification, recipient: other_user, actor: actor, read_at: nil) }

      it 'only returns notifications for the given user' do
        regular_notification
        other_user_notification

        expect(result).to include(regular_notification)
        expect(result).not_to include(other_user_notification)
      end
    end
  end
end
