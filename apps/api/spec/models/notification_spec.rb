RSpec.describe Notification, type: :model do
  it 'supports the mention kind' do
    expect(build(:notification)).to be_mention
  end
end
