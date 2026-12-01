import Link from "next/link";
import { Icon } from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import { copy } from "@/lib/data";

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <div className="narrow-page">
      <p className="eyebrow">{t.notFoundEyebrow}</p>
      <h1>{t.notFoundTitle}</h1>
      <p>{t.notFoundBody}</p>
      <Link className="button button--primary" href="/">
        {t.notFoundBack} <Icon name="arrow" />
      </Link>
    </div>
  );
}
