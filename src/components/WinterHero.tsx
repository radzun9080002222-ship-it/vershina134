import { Phone } from "lucide-react";
import { PHONE_HREF } from "../data";
import Messengers from "./Messengers";
import MonthlyCleaningBadge from "./MonthlyCleaningBadge";
import "../winter.css";

function Snowflake({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" className={`snow-crystal ${className}`} viewBox="0 0 64 64" fill="none"
      stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8">
      {[0, 60, 120, 180, 240, 300].map(angle => (
        <path key={angle} transform={`rotate(${angle} 32 32)`}
          d="M32 32V2m-5 5 5 5 5-5m-13 6 8 8 8-8M26 22l6-3 6 3" />
      ))}
    </svg>
  );
}

export default function WinterHero() {
  return (
    <section id="top" data-site-theme="winter-v3" className="snow-hero">
      <div className="snow-layout">
        <div className="snow-story">
          <img className="snow-bough" src="/images/winter-bough.webp" alt="" width="870" height="484" decoding="async" />
          <Snowflake className="snow-high" />
          <Snowflake className="snow-side" />
          <p className="snow-brand">Вершина</p>
          <p className="snow-service">Зимняя уборка<br />квартир и домов</p>
          <h1 className="sr-only">Уборка квартир и домов в Волжском</h1>
          <div className="snow-title" aria-hidden="true">Чисто<span>.</span>
            <div className="snow-city">в Волжском<Snowflake className="snow-small" /></div>
          </div>
          <p className="snow-intro">
            <strong>Отдыхайте после праздников.</strong>
            Соберём хвою, вымоем полы и наведём порядок на кухне. Точную цену назовём до приезда.
          </p>
          <div className="snow-actions">
            <a href={PHONE_HREF} className="btn-primary">Позвонить <Phone size={18} aria-hidden="true" /></a>
            <a href="#calc" className="snow-calc">Рассчитать стоимость</a>
          </div>
          <Messengers className="snow-contacts" />
        </div>
        <div className="snow-picture">
          <img className="snow-room" alt="Зимняя гостиная, за окном — Волжский: Картинная галерея. Иллюстрация"
            src="/images/newyear-living-room-1120.webp" width="1120" height="1344" fetchPriority="high"
            srcSet="/images/newyear-living-room-560.webp 560w, /images/newyear-living-room-840.webp 840w, /images/newyear-living-room-1120.webp 1120w"
            sizes="(min-width: 1540px) 700px, (min-width: 900px) 46vw, (min-width: 680px) 640px, calc(100vw - 40px)" />
          <MonthlyCleaningBadge />
        </div>
        <dl className="snow-facts">
          <div><dt>47</dt><dd>пунктов чек-листа приёмки</dd></div>
          <div><dt>48 ч</dt><dd>гарантии после уборки</dd></div>
          <div><dt>0 ₽</dt><dd>доплат на месте</dd></div>
        </dl>
      </div>
    </section>
  );
}
