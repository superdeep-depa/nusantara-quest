export type GameProps = {
  onFinish: (xp: number, coins: number) => void
  onQuit: () => void
  onAgain: () => void
  say: (t: string, parts?: string[] | boolean) => void
}
