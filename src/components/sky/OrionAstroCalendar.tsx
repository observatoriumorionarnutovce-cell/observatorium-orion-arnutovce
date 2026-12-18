import { CALENDAR_EVENTS } from '../../data/observatoryData';

export function OrionAstroCalendar({ id = 'astro-calendar' }: { id?: string }) {
  return (
    <section id={id} className="w-full py-12 bg-surface-container rounded-2xl p-6 lg:p-8 shadow-xl border border-outline-variant/20 flex flex-col gap-space-lg">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-space-xs max-w-2xl">
          <span className="font-label-sm text-label-sm text-primary uppercase">
            Astronomický kalendár úkazov · Europe/Bratislava
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            Najbližšie nebeské úkazy nad Arnutovcami
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Prehľad významných astronomických momentov, meteorických rojov a opozícií plánovaných pre pozorovateľov na Spiši.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CALENDAR_EVENTS.map((ev) => (
          <div key={ev.title} className="bg-surface-container-low rounded-xl p-5 border border-outline-variant/20 flex flex-col gap-2.5 shadow-md">
            <div className="flex items-center justify-between gap-2 text-xs text-primary font-label-sm uppercase">
              <span>{ev.date}</span>
              <span className="bg-primary/10 px-2.5 py-1 rounded">{ev.type}</span>
            </div>
            <h3 className="font-title-lg text-title-lg text-on-surface">{ev.title}</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">{ev.note}</p>
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tabular-nums pt-1 border-t border-outline-variant/15">
              Pozorovacie okno: {ev.window}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
