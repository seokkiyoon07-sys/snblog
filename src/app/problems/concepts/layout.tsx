import 'katex/dist/katex.min.css';
import './si-quantities.css';
import './world-comparison.css';
import './science-reading.css';

export default function ConceptsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
