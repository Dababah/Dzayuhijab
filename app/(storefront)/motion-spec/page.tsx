import { DocPage } from "@/components/DocPage";

export default function MotionSpec() {
  const rows = [
    [
      "Hero headline",
      "Page load",
      "opacity, translateY",
      "480ms",
      "standard",
      "60ms/word",
      "Fade only",
    ],
    ["Satin layers", "Continuous", "translate3d", "8000ms", "standard", "—", "Static"],
    ["Product card", "Hover", "translateY, scale", "320ms", "emphasized", "—", "No transform"],
    ["Cart drawer", "Click", "translateX, rotateY", "320ms", "standard", "—", "Fade"],
    ["Section reveal", "Scroll", "opacity, translateY", "480ms", "standard", "60ms", "Fade"],
    ["KPI values", "Page load", "opacity, translateY", "480ms", "standard", "60ms", "Fade"],
    ["Chart bars", "Page load", "scaleY", "800ms", "standard", "60ms", "Show final"],
  ];
  return (
    <DocPage title="Motion Spec">
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Element</th>
              <th>Trigger</th>
              <th>Property</th>
              <th>Duration</th>
              <th>Easing</th>
              <th>Delay</th>
              <th>Reduced motion</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]}>
                {r.map((c) => (
                  <td key={c}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>motion/react mapping</h2>
      <pre>{`<motion.div\n  initial={{ opacity: 0, y: reduce ? 0 : 24 }}\n  whileInView={{ opacity: 1, y: 0 }}\n  transition={{ duration: .48, ease: [0.2, 0, 0, 1] }}\n/>`}</pre>
    </DocPage>
  );
}
