import { contentFilter, detectCrisis, moodIsCrisis } from '@/lib/safety'

describe('contentFilter', () => {
  it('allows supportive and neutral messages', () => {
    expect(contentFilter('Hope everyone has a peaceful week!').blocked).toBe(false)
    expect(contentFilter('Feeling a bit stressed about exams, any tips?').blocked).toBe(false)
    expect(contentFilter('').blocked).toBe(false)
  })

  it('blocks abusive or bullying language', () => {
    expect(contentFilter('You are such an idiot').blocked).toBe(true)
    expect(contentFilter('nobody likes you').blocked).toBe(true)
    expect(contentFilter('kys').blocked).toBe(true)
  })
})

describe('detectCrisis', () => {
  it('detects self-harm or crisis language', () => {
    expect(detectCrisis('I want to end my life')).toBe(true)
    expect(detectCrisis('Thinking about self-harm lately')).toBe(true)
    expect(detectCrisis("I don't want to be here anymore")).toBe(true)
    expect(detectCrisis('I am feeling suicidal')).toBe(true)
  })

  it('does not trigger on normal stress or academic pressure', () => {
    expect(detectCrisis('I have three exams this week and I am tired')).toBe(false)
    expect(detectCrisis('Feeling lonely on campus today')).toBe(false)
    expect(detectCrisis('')).toBe(false)
  })
})

describe('moodIsCrisis', () => {
  it('flags lowest mood (1) as crisis', () => {
    expect(moodIsCrisis(1)).toBe(true)
    expect(moodIsCrisis(2)).toBe(false)
    expect(moodIsCrisis(5)).toBe(false)
  })
})
