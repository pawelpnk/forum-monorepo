FactoryBot.define do
  factory :game_score do
    user
    game_key { 'snake' }
    score { 1200 }
    duration_ms { 90_000 }
    metadata { {} }

    trait :tetris do
      game_key { 'tetris' }
      metadata { { lines: 12, level: 3 } }
    end
  end
end
