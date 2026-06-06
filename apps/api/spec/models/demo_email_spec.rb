RSpec.describe DemoEmail do
  subject(:demo_email) { build(:demo_email) }

  it 'is valid with default attributes' do
    expect(demo_email).to be_valid
  end

  it 'requires recipient email' do
    demo_email.recipient_email = ''

    expect(demo_email).not_to be_valid
    expect(demo_email.errors[:recipient_email]).to include("can't be blank")
  end

  it 'requires subject' do
    demo_email.subject = ''

    expect(demo_email).not_to be_valid
    expect(demo_email.errors[:subject]).to include("can't be blank")
  end

  it 'requires body text' do
    demo_email.body_text = ''

    expect(demo_email).not_to be_valid
    expect(demo_email.errors[:body_text]).to include("can't be blank")
  end

  it 'requires kind' do
    demo_email.kind = ''

    expect(demo_email).not_to be_valid
    expect(demo_email.errors[:kind]).to include("can't be blank")
  end

  it 'allows empty metadata object' do
    demo_email.metadata = {}

    expect(demo_email).to be_valid
  end
end
