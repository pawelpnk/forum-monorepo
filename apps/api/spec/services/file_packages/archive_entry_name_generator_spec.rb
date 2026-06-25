RSpec.describe FilePackages::ArchiveEntryNameGenerator do
  subject(:generator) { described_class.new }

  it 'sanitizes filenames using FilePackage.sanitize_filename' do
    allow(FilePackage).to receive(:sanitize_filename).and_call_original

    generator.call('../secret note.txt')

    expect(FilePackage).to have_received(:sanitize_filename).with('../secret note.txt')
  end

  it 'returns the sanitized filename when it is not used yet' do
    expect(generator.call('../secret note.txt')).to eq('secret note.txt')
  end

  it 'appends counters before the extension for duplicate filenames' do
    expect(generator.call('report.txt')).to eq('report.txt')
    expect(generator.call('report.txt')).to eq('report-2.txt')
    expect(generator.call('report.txt')).to eq('report-3.txt')
    expect(generator.call('report.txt')).to eq('report-4.txt')
  end

  it 'appends counters for duplicate filenames without extensions' do
    expect(generator.call('README')).to eq('README')
    expect(generator.call('README')).to eq('README-2')
  end

  it 'handles blank or unsafe filenames through the sanitize fallback' do
    expect(generator.call('')).to eq('file')
    expect(generator.call('')).to eq('file-2')
  end
end
