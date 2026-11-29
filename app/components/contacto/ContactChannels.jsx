import { cardCls } from '../forms/styles.js';
import { INSTAGRAM_URL, BRAND_FULL } from '../../content/site.js';

/** Canales oficiales: card blanca junto al formulario. */
export default function ContactChannels() {
  return (
    <aside aria-labelledby="canales-titulo" className={cardCls}>
      <h2 id="canales-titulo" className="!text-xl">Canales</h2>
      <p className="mt-2 text-[#4a554e]">Organiza {BRAND_FULL}.</p>
      <dl className="mt-6 space-y-5">
        <div>
          <dt className="text-sm font-medium text-[#4a554e]">Instagram</dt>
          <dd>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-semibold text-carbon underline underline-offset-4 hover:no-underline"
            >
              @granfondoguapiles
              <span className="sr-only"> (se abre en una pestaña nueva)</span>
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-[#4a554e]">Otros</dt>
          <dd className="mt-1 text-carbon">Canales adicionales por confirmar.</dd>
        </div>
      </dl>
    </aside>
  );
}
