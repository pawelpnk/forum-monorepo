RSpec.describe Notification, type: :model do
  it 'supports the mention kind' do
    expect(build(:notification)).to be_mention
  end

  it 'supports the reply kind' do
    expect(build(:notification, :reply)).to be_reply
  end

  it 'supports the message kind' do
    expect(build(:notification, :message)).to be_message
  end
end
