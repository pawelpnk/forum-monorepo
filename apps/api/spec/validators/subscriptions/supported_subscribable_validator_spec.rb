RSpec.describe Subscriptions::SupportedSubscribableValidator do
  describe '#call' do
    subject(:result) { described_class.new(record: record).call }

    context 'with a Topic' do
      let(:record) { Topic.new }

      it 'does not raise' do
        expect { result }.not_to raise_error
      end
    end

    context 'with a LoungePost' do
      let(:record) { LoungePost.new }

      it 'does not raise' do
        expect { result }.not_to raise_error
      end
    end

    context 'with an unsupported record' do
      let(:record) { User.new }

      it 'raises an argument error' do
        expect { result }.to raise_error(
          ArgumentError,
          'Unsupported subscribable: User'
        )
      end
    end

    context 'with nil' do
      let(:record) { nil }

      it 'raises an argument error' do
        expect { result }.to raise_error(
          ArgumentError,
          'Unsupported subscribable: NilClass'
        )
      end
    end
  end
end
