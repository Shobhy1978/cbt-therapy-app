export const TAGS = [
    "anxiety",
    "depression",
    "stress",
    "panic",
    "sleep",
    "anger",
    "grief",
    "self-esteem",
    "relationships",
    "meditation",
    "mindfulness"
] as const

export type Tag = typeof TAGS[number]
