export default function Info({ text }: { text: string }) {
  return <span className="info" title={text} aria-hidden="true">i</span>;
}
