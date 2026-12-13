import RakaView from './RakaView'
export default function Mascot({ text }: { text: string }) {
  return (
    <div className="mascot" aria-live="polite">
      <RakaView msg={text} />
      <div className="say"><b>Pandu</b>{text}</div>
    </div>
  )
}
