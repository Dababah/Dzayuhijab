import { DocPage } from "@/components/DocPage";
import { Icon } from "@/components/Icon";

export default function Components() {
  return (
    <DocPage title="Components">
      <div className="component-showcase">
        <button className="button button--primary">Primary action</button>
        <button className="button button--secondary">Secondary</button>
        <span className="status-pill pending">
          <Icon name="clock" />
          Pending
        </span>
        <span className="status-pill paid">
          <Icon name="check" />
          Paid
        </span>
        <div className="stepper">
          <button>−</button>
          <span>1</span>
          <button>+</button>
        </div>
      </div>
    </DocPage>
  );
}
