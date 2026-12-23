import { getTranslations } from 'next-intl/server';
import Stamp from '@/components/manifest/Stamp';
import LowerMotion from './LowerMotion';
import ProcessMotion from './ProcessMotion';

const steps = ['c1', 'c2', 'c3', 'c4', 'c5'] as const;
const ROTATIONS = [-7, -4, -8, -3, -6];

/** The five checkpoints. The route is drawn by the scroll and stamps each one it reaches. */
export default async function Process() {
  const t = await getTranslations('manifest');
  return (
    <section id="process" aria-labelledby="process-heading" className="mf-section mf-wipe tone-field">
      <LowerMotion className="sheet">
        <h2 id="process-heading" className="mf-h2 max-w-[18ch]">{t('processHeading')}</h2>
      </LowerMotion>
      <ProcessMotion>
        <div className="sheet relative mt-14 lg:mt-20">
          <div aria-hidden className="mf-route"><i data-route-draw /></div>
            <ol className="lg:grid lg:grid-cols-5 lg:gap-8">
              {steps.map((k, i) => (
                <li key={k} data-step className="relative pb-12 pl-10 last:pb-0 lg:pb-0 lg:pl-0 lg:pt-12">
                  <span aria-hidden data-node className="mf-route-node" />
                  <h3 className="text-2xl font-bold tracking-tight text-[var(--ink)]">{t(`checkpoints.${k}.name`)}</h3>
                  <p className="u-body mt-3 max-w-[34ch]">{t(`checkpoints.${k}.detail`)}</p>
                  <Stamp label={t('stamp')} sub={t('stampBy')} rotate={ROTATIONS[i]} strike="pending" className="mt-6" />
                </li>
              ))}
            </ol>
        </div>
      </ProcessMotion>
    </section>
  );
}
