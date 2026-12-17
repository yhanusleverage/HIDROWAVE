import type { DocsPageContent } from '../docs/types';

const help = {
  title: 'Need more help?',
  body: 'For commercial support, assisted installation, or training, see our plans.',
  emailLabel: 'Email',
  email: 'suporte@hydrowave.com',
  plansLabel: 'View plans and services',
  plansHref: '/planos',
};

export const operacaoEn: Record<'comecar' | 'seguranca' | 'falhas' | 'dosagem' | 'limites', DocsPageContent> = {
  comecar: {
    slug: 'comecar',
    title: 'How to start',
    subtitle: 'Tank startup order: sensors, network, pumps, and Auto last',
    breadcrumb: 'How to start',
    sections: [
      {
        id: 'order',
        title: 'Order matters',
        accent: 'brand',
        paragraphs: [
          'Do not turn on Auto EC or Auto pH “just to see what happens.” First power the controller, then confirm pH, EC, temperature and level read well, then network and display, then tell the system which pump is which, calibrate, and only then enable Auto.',
          'If Auto is on with a low tank, no recirculation, or a doubtful reading, the system must pause dosing. That pause is correct: it is not a screen error.',
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'Do not enable Auto on the first boot',
            body: 'Leave Auto EC and Auto pH off until EC, pH and temperature are stable, and the level is no longer 0/4 with no water in the tank.',
          },
        ],
      },
      {
        id: 'power',
        title: '1. Power and pumps',
        accent: 'warn',
        paragraphs: [
          'The controller and relay modules have their own supply. Pumps and valves sit on the relay contact, sized for your mains.',
          'For pumps and motors, size the relay for inrush current, not only running current. Inrush is what stresses the contact most.',
        ],
        bullets: [
          'Keep the controller dry, away from drips and concentrate.',
          'Do not run power cables with sensor cables.',
          'If a pump will not start or a relay overheats, fix sizing before forcing Auto.',
        ],
      },
      {
        id: 'sensors',
        title: '2. Sensors before Auto',
        accent: 'ph',
        steps: [
          { title: 'pH and temperature', body: 'The probe must answer with stable values. If pH or temperature is blank or jumps without sense, do not enable Auto pH.' },
          { title: 'EC', body: 'EC must settle in the tank. Do not decide a dose just because there is a number: check that the reading is fresh and matches the water.' },
          { title: 'Tank level', body: 'Level probes must be working. Without a real level, automatic dosing stays blocked — and it should.' },
          { title: 'Dilution', body: 'If you use automatic dilution, the flow meter only counts during drain/fill. Without real flow, do not treat dilution as finished.' },
        ],
      },
      {
        id: 'network',
        title: '3. Network, cloud and display',
        accent: 'wait',
        steps: [
          { title: '2.4 GHz Wi-Fi', body: 'The controller does not use 5 GHz. On the local display: scan, password and cloud profile.' },
          { title: 'Device online', body: 'The unit must show as online. An old reading is not a current reading: check the time of the last sample.' },
          { title: 'Local display', body: 'The HMI shows what the controller already measured. If you only see EC and pH or temperature is missing, the issue is the probe or the link, not the chart drawing.' },
        ],
      },
      {
        id: 'typing',
        title: '4. Name pumps and calibrate',
        accent: 'ec',
        steps: [
          { title: 'Point out recirculation', body: 'Tell the system which pump mixes the tank. Without that, Auto EC/pH has no reliable mix.' },
          { title: 'Calibrate pumps', body: 'Fixed time, collected volume, ml per second. A dose calculated from invented flow is not a dose.' },
          { title: 'Calibrate pH and EC', body: 'pH at two points. EC with a standard solution. A dirty or dry probe gives a number, not a measurement.' },
          { title: 'Test by hand', body: 'Turn recirculation, fill and drain from manual control and confirm the right pump moves.' },
        ],
      },
      {
        id: 'auto',
        title: '5. Enable Auto last',
        accent: 'brand',
        paragraphs: [
          'With good sensors, a real level, recirculation indicated and calibrated pumps, arm the dosing lock and enable Auto EC or Auto pH. Without the lock, Auto does not start a new cycle.',
          'The first cycle should show a dose, a mix wait, and a new reading. If it says dosing is blocked by level, do not force it: fill or check the probes and let it release on its own.',
        ],
      },
    ],
    prev: { href: '/support/plataforma', label: 'First setup' },
    next: { href: '/support/funcoes', label: 'Functions and rules' },
    help,
  },

  seguranca: {
    slug: 'seguranca',
    title: 'Operate safely',
    subtitle: 'When Auto will not dose, and what you must still watch at the tank',
    breadcrumb: 'Operate safely',
    sections: [
      {
        id: 'principle',
        title: 'The dose waits until the tank is ready',
        accent: 'danger',
        paragraphs: [
          'A “correct” dose at the wrong moment is still a risk. HydroWave pauses Auto EC and Auto pH when level is not valid, when dilution or a tank procedure is running, or when recirculation is not ready.',
          'Ready recirculation and enough level are two different things. The pump can be on and dosing can still be blocked because the tank is empty. “Recirculation OK” does not authorize a dose.',
        ],
      },
      {
        id: 'gates',
        title: 'Why Auto will not dose',
        accent: 'warn',
        table: {
          headers: ['Situation', 'What the system does', 'What you do'],
          rows: [
            { cells: ['Low tank or no real level reading', 'Pauses Auto EC/pH', 'Do not force. Check water and level probes'] },
            { cells: ['Recirculation pump not indicated', 'Pauses dosing', 'Indicate which pump mixes and save'] },
            { cells: ['Recirculation off', 'Pauses dosing', 'Turn mix on, or the rule that holds it'] },
            { cells: ['Dilution or tank procedure running', 'Pauses Auto EC/pH', 'Wait until it finishes'] },
            { cells: ['Doubtful or stale pH or EC', 'Will not use that value for a new cycle', 'Do not dose by hand from an old number'] },
            { cells: ['Dosing lock open', 'Does not start a new cycle', 'Arm only when the plant is ready'] },
            { cells: ['Auto off', 'Measures, but does not dose alone', 'Enable only after startup'] },
          ],
        },
      },
      {
        id: 'manual',
        title: 'Manual control',
        accent: 'brand',
        paragraphs: [
          'Manual control is for testing and intervention. If a pump is locked, a rule or Auto is using it. That stops two owners from moving the same pump.',
          'If you need to intervene, stop the automation on that output first. Turning a rule off and leaving the pump halfway is not a safe state.',
        ],
      },
      {
        id: 'operator',
        title: 'What you cannot leave to the screen',
        accent: 'warn',
        bullets: [
          'Confirm liquid actually left. A motor can spin with a loose tube, air, or a blockage.',
          'Do not dose blind if the reading looks stale.',
          'Do not leave a pump “because the system will remember to turn it off” while you work on the hydraulics.',
          'Keep probes in flow. In still water they read the past, not the tank.',
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'Honest limit',
            body: 'The system pauses dosing for level, mix and procedures. If a pump stays on after a rare fault, cut power to the load. Always confirm at the plant, not only on the dashboard.',
          },
        ],
      },
    ],
    prev: { href: '/support/auto', label: 'Auto EC/pH in practice' },
    next: { href: '/support/falhas', label: 'When something fails' },
    help,
  },

  falhas: {
    slug: 'falhas',
    title: 'When something fails',
    subtitle: 'What to check first, and what not to do while diagnosing',
    breadcrumb: 'When something fails',
    sections: [
      {
        id: 'separate',
        title: 'Three different problems',
        accent: 'brand',
        paragraphs: [
          'Sensor, network and pump can look the same on the dashboard: the number does not move. They are not the same problem.',
        ],
        table: {
          headers: ['What you see', 'First question', 'Do not do this'],
          rows: [
            { cells: ['pH or temperature blank', 'Does the probe answer?', 'Do not enable Auto pH'] },
            { cells: ['EC yes, pH no', 'Does pH reach the local display?', 'Do not assume the tank is fine from EC alone'] },
            { cells: ['Level 0/4 and dose blocked', 'Is there water, and do level probes work?', 'Do not “simulate” level on a real plant to unlock'] },
            { cells: ['Dashboard still, controller measuring', 'Is the last reading time recent?', 'Do not restart pumps to “wake” the chart'] },
            { cells: ['Rule does not move the pump', 'Is the pump module online and the pump correctly indicated?', 'Do not rename outputs without checking the rule'] },
          ],
        },
      },
      {
        id: 'sensors',
        title: 'Sensors',
        accent: 'ph',
        bullets: [
          'Missing pH or temperature: check probe power, cable and that the transmitter is on.',
          'Unstable pH: dry probe, bubble, or water that is too clean. Do not calibrate on a reading that will not settle.',
          'Level always empty or always full: check probe mounting and whether the tank really has water.',
          'EC that does not change after a dose: mix stopped, air in the line, or the dose never reached the tank.',
        ],
      },
      {
        id: 'dose',
        title: 'The dose does not reach the tank',
        accent: 'ec',
        paragraphs: [
          'The system can mark a pump run as finished while liquid never left. A loose coupling, air, a crooked cut or a blocked tube does not always raise a screen error.',
        ],
        steps: [
          { title: 'Look at the pump', body: 'Confirm the right output turned on.' },
          { title: 'Look at the liquid', body: 'A measured test dose is worth more than the history.' },
          { title: 'Look at the mix', body: 'If EC does not rise, water may have entered or recirculation may be stopped.' },
          { title: 'Look at the next attempt', body: 'If pH does not move and the system doses again immediately, mixing time is missing. Reducing dose size does not fix a reading taken too soon.' },
        ],
      },
      {
        id: 'cloud',
        title: 'Display and cloud',
        accent: 'wait',
        bullets: [
          'Wi-Fi connected does not mean the reading is current. Check the time of the last sample.',
          'If the cloud is behind, the controller remains the plant’s source of truth.',
          'After a restart, confirm Auto did not start dosing before a new reading.',
        ],
      },
      {
        id: 'stop',
        title: 'Stop safely',
        accent: 'danger',
        steps: [
          { title: 'Turn Auto off', body: 'Auto EC and Auto pH stop dosing. The system keeps measuring.' },
          { title: 'Close what is open', body: 'Fill, drain and transfers must not stay on because a rule stopped halfway.' },
          { title: 'Confirm at the tank', body: 'The dashboard is support. Level and flow are checked on the plant.' },
        ],
      },
      {
        id: 'power-cut',
        title: 'Power failed mid-dose',
        accent: 'ec',
        paragraphs: [
          'When power returns, the system may resume what was left. Details are in If power fails mid-dose.',
        ],
      },
    ],
    prev: { href: '/support/seguranca', label: 'Operate safely' },
    next: { href: '/support/dosagem', label: 'If power fails mid-dose' },
    help,
  },

  dosagem: {
    slug: 'dosagem',
    title: 'If power fails mid-dose',
    subtitle: 'How Auto doses in chunks, and what happens if power drops',
    breadcrumb: 'Power cut',
    sections: [
      {
        id: 'how',
        title: 'The dose comes in chunks',
        accent: 'ec',
        paragraphs: [
          'Auto EC and Auto pH do not “weigh” liquid at the pump. They compute each shot from calibrated flow (ml per second) and the chunk size you configured.',
          'Example: 7 ml left and each chunk is 2 ml → 2 + 2 + 2 + 1, with a short pause between them. Only when a chunk finishes (pump OFF) does the system count it as delivered.',
        ],
        callouts: [
          {
            variant: 'info',
            title: 'Dilution is different',
            body: 'In dilution, the flow meter counts real drain/fill volume. In Auto EC/pH, dosing remains time × calibrated flow. That is why pump calibration matters.',
          },
        ],
      },
      {
        id: 'ledger',
        title: 'The system remembers what was left',
        accent: 'brand',
        paragraphs: [
          'When a dose starts, the controller stores the plan: how much it should deliver and how much already finished. It updates that memory when each chunk closes and when recirculation starts. When the sequence finishes cleanly, it clears the plan.',
        ],
        bullets: [
          'It covers EC (several nutrients) and pH (acid or base).',
          'If power fails, on return it can continue from what remained.',
          'It does not invent millilitres: it only knows chunks it already closed.',
        ],
      },
      {
        id: 'power',
        title: 'What happens if power drops',
        accent: 'warn',
        paragraphs: [
          'With no power, pumps stop. On reboot, the controller checks for an open plan and resumes only what was left.',
        ],
        steps: [
          { title: 'Between chunks or between nutrients', body: 'Resume is clean. Closed work was already stored.' },
          { title: 'Mid-shot', body: 'That chunk was not counted. On return it may repeat. Overdose can be up to one chunk (the size you configured).' },
          { title: 'During recirculation', body: 'Only mix resumes. Already closed dose is not repeated.' },
          { title: 'Uncalibrated pump on resume', body: 'The plan is kept, but that pump does not resume until flow is calibrated.' },
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'The weak point',
            body: 'A half-finished shot leaves real liquid unaccounted for. The system does not guess how much left before the cut.',
          },
        ],
      },
      {
        id: 'learn',
        title: 'After a cut, that cycle is not used to learn',
        accent: 'ph',
        paragraphs: [
          'Auto can adjust its memory of the tank (how EC or pH responds to a dose) after a clean cycle. If the cycle broke from a cut, that learning is skipped for both EC and pH.',
        ],
        bullets: [
          'The reading from before the cut is no longer a reliable “before”.',
          'The resumed dose may not be exactly the original plan.',
          'The next full cycle, without a cut, can learn again as usual.',
        ],
      },
      {
        id: 'operator',
        title: 'What you should do',
        accent: 'danger',
        bullets: [
          'After a reboot mid-Auto, check whether dose or recirculation resumed.',
          'If power cut mid-shot, expect a possible small excess and confirm EC/pH before another large correction.',
          'Disarm Auto and confirm pumps are off before “forcing” a clean state.',
          'Calibrate flow. Without real ml/s, the system counts time, not liquid.',
        ],
      },
    ],
    prev: { href: '/support/falhas', label: 'When something fails' },
    next: { href: '/support/limites', label: 'What to watch always' },
    help,
  },

  limites: {
    slug: 'limites',
    title: 'What to watch always',
    subtitle: 'Where the plant stalls, and what you should not treat as settled from the screen alone',
    breadcrumb: 'What to watch',
    sections: [
      {
        id: 'chain',
        title: 'From probe to tank',
        accent: 'brand',
        layers: [
          { title: '1. Probe and cable', body: 'pH, temperature, EC, level and flow. If this link lies, everything above it lies with it.', accent: 'ph' },
          { title: '2. Controller', body: 'Reads, decides Auto EC/pH and commands pumps. It is the plant’s source of truth.', accent: 'ec' },
          { title: '3. Pump modules', body: 'Turn relays on and off. Without the link, the order does not arrive even if the web asked for it.', accent: 'wait' },
          { title: '4. Network and cloud', body: 'For seeing and commanding remotely. They do not replace the controller.', accent: 'brand' },
          { title: '5. Web and local display', body: 'They show and configure. A correct screen does not fix a wrong probe.', accent: 'neutral' },
        ],
      },
      {
        id: 'bottlenecks',
        title: 'Where it often stalls',
        accent: 'warn',
        table: {
          headers: ['Stall', 'How it shows', 'What helps'],
          rows: [
            { cells: ['One controller', 'The whole plant depends on that unit', 'Do not split the same decision across screens'] },
            { cells: ['Unstable pH/temperature probe', 'pH blank or jumping', 'Cable, power and a clean probe'] },
            { cells: ['Pump module offline', 'You asked ON and the pump does not move', 'Module online, same coverage'] },
            { cells: ['Cloud lag', 'Dashboard still while the plant measures', 'Check the time of the last reading'] },
            { cells: ['Wrong recirculation pump indicated', 'Web says OK and Auto stays paused', 'Save again which pump mixes'] },
          ],
        },
      },
      {
        id: 'weak',
        title: 'What most breaks trust',
        accent: 'danger',
        paragraphs: [
          'The chain fails first where a false number still looks useful, or where a pump stays on and nobody confirms at the tank.',
        ],
        bullets: [
          'Without valid pH there is no honest Auto pH, and water temperature often rides the same link.',
          'Without a real level, Auto blocks (correct), but there is no automatic operation until the probes return.',
          '“Recirculation OK” is not the same as “there is enough water”.',
          'A spinning pump does not prove nutrient arrived. A measured test dose does.',
          'The dashboard can show the last good value after the probe already failed. Sample time is part of the measurement.',
          'If power cuts mid-shot, that chunk can repeat. Confirm EC/pH before another large correction.',
        ],
      },
      {
        id: 'use',
        title: 'How to use these pages',
        accent: 'neutral',
        paragraphs: [
          'Startup → How to start. Auto doubts → Operate safely. Something odd → When something fails. Power mid-dose → If power fails mid-dose.',
        ],
      },
    ],
    prev: { href: '/support/dosagem', label: 'If power fails mid-dose' },
    next: { href: '/support', label: 'Start Here' },
    help,
  },
};
