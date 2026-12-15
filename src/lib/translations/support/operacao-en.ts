import type { DocsPageContent } from '../docs/types';

const help = {
  title: 'Need more help?',
  body: 'For commercial support, assisted installation, or technical training, see our plans.',
  emailLabel: 'Email',
  email: 'suporte@hydrowave.com',
  plansLabel: 'View plans and services',
  plansHref: '/planos',
};

export const operacaoEn: Record<'comecar' | 'seguranca' | 'falhas' | 'dosagem' | 'limites', DocsPageContent> = {
  comecar: {
    slug: 'comecar',
    title: 'How to start',
    subtitle: 'Startup order: power, sensors, network, relay typing, and only then Auto',
    breadcrumb: 'How to start',
    sections: [
      {
        id: 'order',
        title: 'Order matters',
        accent: 'brand',
        paragraphs: [
          'HydroWave is not powered on just to see what happens. First the controller is powered, then sensors must read, then network and cloud, then pump typing, and only at the end Auto EC or Auto pH.',
          'If Auto is turned on with an invalid reading, a low tank, or recirculation off, the system must pause dosing. That pause is correct. It is not a UI failure.',
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'Do not enable Auto on the first boot',
            body: 'Leave Auto EC and Auto pH off until the dashboard shows stable EC, pH and temperature, and the level is no longer 0/4 with no water.',
          },
        ],
      },
      {
        id: 'power',
        title: '1. Separate supply and load',
        accent: 'warn',
        paragraphs: [
          'The Core and the Atlas units use their own supply. Pumps, valves and dosers sit on the relay contact, sized for the local mains.',
          'For motors and pumps, size the relay for inrush current, not running current. Inrush is what the contact must survive on every switch-on, and it can be several times the steady draw.',
        ],
        bullets: [
          'Keep the controller dry, away from drips and concentrate.',
          'Inductive load: pump, solenoid, motor. Relay with inrush margin.',
          'Do not run power cable together with the sensor bus.',
        ],
      },
      {
        id: 'sensors',
        title: '2. Sensors before automation',
        accent: 'ph',
        steps: [
          { title: 'Modbus pH and temperature', body: 'The transmitter must answer. On the monitor, a valid reading shows pH and temperature with error 0x00. 0xE2 is a timeout: the Core asked and nothing answered. 0xE0 is an invalid reply.' },
          { title: 'EC', body: 'The analog probe must give a stable value. Current firmware accepts EC even if Modbus pH is down. Do not use that reading to decide a dose unless the rest of the tank is confirmed.' },
          { title: 'Levels L1–L4', body: 'The level expander must be on the bus. Without it there are no real probes, and dosing stays blocked by level.' },
          { title: 'Flow', body: 'The flow meter only counts during dilution. Without valid pulses, dilution must not be treated as finished.' },
        ],
      },
      {
        id: 'network',
        title: '3. Network, cloud and display',
        accent: 'wait',
        steps: [
          { title: '2.4 GHz Wi-Fi', body: 'The Core does not use 5 GHz. On the HMI: scan, SSID, password, cloud profile. The Core access point remains the fallback when there is no display.' },
          { title: 'Cloud', body: 'The device must show as online. Old telemetry is not current telemetry: check the time of the last reading.' },
          { title: 'MQTT connected', body: 'If the MQTT link is down, the dashboard can lag even while the Core keeps measuring.' },
          { title: 'HMI', body: 'The local screen shows what the Core already has. If only EC arrives, pH or temperature is missing on the link, not on the chart.' },
        ],
      },
      {
        id: 'typing',
        title: '4. Typing and calibration',
        accent: 'ec',
        steps: [
          { title: 'Type the circulation pump', body: 'Without a typed recirculation pump, Auto EC and Auto pH have no mix. The recirculation badge must match what the Core stored, not only what the web shows.' },
          { title: 'Calibrate pumps', body: 'Each pump is measured: fixed time, collected volume, ml/s. A dose calculated from an invented flow is not a dose.' },
          { title: 'Calibrate pH and EC', body: 'pH at two points. EC with a standard solution. A dirty or dry probe gives a number, not a measurement.' },
          { title: 'Test by hand', body: 'Turn recirculation, fill and drain from manual control and confirm the right relay moves the right load.' },
        ],
      },
      {
        id: 'auto',
        title: '5. Enable Auto last',
        accent: 'brand',
        paragraphs: [
          'With valid sensors, a real level, typed recirculation and calibrated pumps, arm the dosing lock and enable Auto EC or Auto pH. Without that lock, Auto does not start a new cycle. The first cycle must show dosing, a mix wait, and a new reading.',
          'If the badge says dosing is blocked by level, do not force the dose. Fill or check the level probes and let the interlock release on its own.',
        ],
      },
    ],
    prev: { href: '/support', label: 'Start Here' },
    next: { href: '/support/seguranca', label: 'Operating safety' },
    help,
  },

  seguranca: {
    slug: 'seguranca',
    title: 'Operating safety',
    subtitle: 'What the system must prevent, and what the operator must still watch',
    breadcrumb: 'Safety',
    sections: [
      {
        id: 'principle',
        title: 'The dose waits until the plant is ready',
        accent: 'danger',
        paragraphs: [
          'A correct dose at the wrong moment is still a risk. HydroWave pauses Auto EC and Auto pH when the tank has no valid level, when dilution or a tank procedure is running, or when recirculation is not ready.',
          'Ready recirculation and enough level are two different conditions. The pump can be on and dosing can still be blocked because the tank is empty. “Recirculation OK” does not authorize a dose.',
        ],
      },
      {
        id: 'gates',
        title: 'What blocks an automatic dose',
        accent: 'warn',
        table: {
          headers: ['Condition', 'What the system does', 'What the operator should do'],
          rows: [
            { cells: ['Low level or no real probe reading', 'Pauses Auto EC/pH', 'Do not force a dose. Check water and the level expander'] },
            { cells: ['Circulation not typed', 'Pauses dosing', 'Type the pump and confirm the Core stored it'] },
            { cells: ['Circulation pump off', 'Pauses dosing', 'Turn recirculation on, or the rule that holds it'] },
            { cells: ['Dilution or tank procedure active', 'Pauses Auto EC/pH', 'Wait for the procedure to finish'] },
            { cells: ['Invalid or stale pH or EC', 'Telemetry omits the value. Auto does not start a cycle without a valid reading from that sensor', 'Do not decide a manual dose from an old number'] },
            { cells: ['Dosing lock disarmed', 'Auto does not start a new cycle', 'Arm only after startup'] },
            { cells: ['Auto off', 'Measures, but does not dose by itself', 'Enable only after startup'] },
          ],
        },
      },
      {
        id: 'manual',
        title: 'Manual control',
        accent: 'brand',
        paragraphs: [
          'Manual control is for testing and for intervention. If the relay is locked, a rule or Auto is using it. That lock stops two owners from moving the same pump.',
          'If you need to intervene, stop the automation that is using that output first. Turning a rule off and leaving the pump half-way is not a safe state.',
        ],
      },
      {
        id: 'operator',
        title: 'What the operator must not delegate',
        accent: 'warn',
        bullets: [
          'Confirm that liquid actually left the line. A motor can spin while the line is loose, full of air, or blocked.',
          'Do not dose blind if the dashboard shows a stale reading.',
          'Do not leave a pump depending on the system remembering to turn it off while you work on the hydraulics.',
          'Keep probes in flow. A probe in still water reads the past, not the tank.',
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'Current limit of the guarantee',
            body: 'The Core pauses dosing for level, mix and procedures. Telemetry omits invalid or stale pH, EC or temperature, and Auto does not start a cycle without a valid reading from that sensor. The default firmware build is a bench build and relaxes extra sensor interlocks: a plant must use the strict build. An independent hard cut that turns an output off if the control loop hangs is not yet a published operating guarantee. During an intervention, cut power to the load.',
          },
        ],
      },
    ],
    prev: { href: '/support/comecar', label: 'How to start' },
    next: { href: '/support/falhas', label: 'When something fails' },
    help,
  },

  falhas: {
    slug: 'falhas',
    title: 'When something fails',
    subtitle: 'How to read the symptom, and what not to do while diagnosing',
    breadcrumb: 'When something fails',
    sections: [
      {
        id: 'separate',
        title: 'Separate the three failures',
        accent: 'brand',
        paragraphs: [
          'A sensor failure, a network failure and an actuator failure look alike on the dashboard: the number does not move. They are not the same problem.',
        ],
        table: {
          headers: ['Symptom', 'First question', 'Do not do this'],
          rows: [
            { cells: ['pH or temperature blank', 'Does Modbus answer?', 'Do not enable Auto pH'] },
            { cells: ['EC present, pH missing', 'Does the HMI receive pH and temperature?', 'Do not assume the tank is fine just because EC arrives'] },
            { cells: ['Level 0/4 and dosing blocked', 'Is there water, and is the level expander online?', 'Do not simulate level on a real plant to unlock the dose'] },
            { cells: ['Dashboard still, Core measuring', 'MQTT, and the time of the last reading?', 'Do not restart pumps to “wake” the chart'] },
            { cells: ['Rule does not move the pump', 'Is the Atlas online and the relay typed?', 'Do not rename the output without checking the rule'] },
          ],
        },
      },
      {
        id: 'sensors',
        title: 'Sensors',
        accent: 'ph',
        bullets: [
          'Modbus 0xE2: timeout. Check transmitter power, A/B, and that the data cable reaches the configured pin.',
          'Modbus 0xE0: there was a reply, but it is not usable. Check address, baud and wiring.',
          'pH out of range or unstable: dry probe, bubble, or water that is too clean. Do not calibrate on top of a reading that will not settle.',
          'Levels: if the expander does not appear on the bus, there are no real L1–L4. Retrying every few seconds is the symptom, not the fix.',
        ],
      },
      {
        id: 'dose',
        title: 'The dose does not arrive',
        accent: 'ec',
        paragraphs: [
          'The system can mark a pump run as finished while the liquid never left. A loose coupling, air in the tube, a crooked cut, or a blocked line does not always raise an error.',
        ],
        steps: [
          { title: 'Look at the output', body: 'Confirm the right relay changed state.' },
          { title: 'Look at the liquid', body: 'A measured test dose is worth more than the history.' },
          { title: 'Look at the mix', body: 'If EC does not rise, water may have entered, or recirculation may be stopped.' },
          { title: 'Look at the next attempt', body: 'If pH does not move and the system doses again immediately, mixing time is missing. Reducing the dose size does not fix a reading taken too soon.' },
        ],
      },
      {
        id: 'cloud',
        title: 'Cloud and display',
        accent: 'wait',
        bullets: [
          'Wi-Fi connected does not mean the cloud is current. Check the time of the last sample.',
          'If MQTT is down, remote control and badges can lag. The Core remains the plant’s source of truth.',
          'If the HMI only receives EC, the failure is in the pH/temperature reading or in what the Core treats as valid, not in the screen drawing.',
          'After a restart, confirm Auto did not start dosing before a new reading.',
        ],
      },
      {
        id: 'stop',
        title: 'Stop safely',
        accent: 'danger',
        steps: [
          { title: 'Turn Auto off', body: 'Auto EC and Auto pH stop dosing. The system keeps measuring.' },
          { title: 'Close what is open', body: 'Fill, drain and transfer pumps must not stay on because a rule stopped halfway.' },
          { title: 'Confirm at the tank', body: 'The dashboard is support. Level and flow are checked on the plant.' },
        ],
      },
      {
        id: 'power-cut',
        title: 'Power loss mid-dose',
        accent: 'ec',
        paragraphs: [
          'If power drops during Auto EC or Auto pH, the Core keeps the open plan in NVS and, on reboot, resumes what was left. Pulse detail, ledger and K learning are in Pulses and power loss.',
        ],
      },
    ],
    prev: { href: '/support/seguranca', label: 'Operating safety' },
    next: { href: '/support/dosagem', label: 'Pulses and power loss' },
    help,
  },

  dosagem: {
    slug: 'dosagem',
    title: 'Pulses and power loss',
    subtitle: 'How the dose is quantified in ml, what is stored in NVS, and what happens if power drops mid-cycle',
    breadcrumb: 'Pulses and power loss',
    sections: [
      {
        id: 'how',
        title: 'How a pulse is quantified',
        accent: 'ec',
        paragraphs: [
          'Auto EC and Auto pH do not measure liquid with a flow meter on the dosing pump. They compute each pulse time from the calibrated flow (ml/s) and the chunk size (pulse_ml).',
          'ON time = chunk_ml ÷ ml/s. If 7 ml remain and pulse_ml is 2, the Core runs 2 + 2 + 2 + 1, with pulse_gap between chunks. When each chunk’s relay turns OFF, that chunk is added to deliveredMl.',
        ],
        table: {
          headers: ['Piece', 'What it is', 'Where it lives'],
          rows: [
            { cells: ['ml/s', 'Pump flow after calibration', 'Calibration / pump NVS'] },
            { cells: ['pulse_ml', 'Maximum size of each chunk', 'Auto EC / Auto pH config'] },
            { cells: ['pulse_gap', 'Pause between chunks of the same nutrient or the same pH path', 'Auto EC / Auto pH config'] },
            { cells: ['plannedMl', 'Plan frozen when the dose opens', 'NVS ledger'] },
            { cells: ['deliveredMl', 'Sum of chunks already closed (relay OFF)', 'NVS ledger'] },
          ],
        },
        callouts: [
          {
            variant: 'info',
            title: 'Dilution is a different path',
            body: 'The dilution flow meter does count real drain/fill volume. Auto EC/pH dosing remains time × calibrated flow.',
          },
        ],
      },
      {
        id: 'ledger',
        title: 'What is stored while dosing',
        accent: 'brand',
        paragraphs: [
          'When a dose opens, the Core freezes a plan in NVS. That plan updates when each pulse closes and when recirculation starts. It is cleared when the sequence finishes cleanly.',
        ],
        table: {
          headers: ['', 'EC', 'pH'],
          rows: [
            { cells: ['NVS key', 'ec_dose_open', 'ph_dose_open'] },
            { cells: ['Contents', 'Relays, plannedMl and deliveredMl per nutrient, phase', 'Relay, acid/base path, plannedMl, deliveredMl, phase'] },
            { cells: ['Phase 0', 'Dosing / gap / wait between nutrients', 'Dosing / gap'] },
            { cells: ['Phase 1', 'Post-sequence recirculation', 'Post-dose recirculation'] },
            { cells: ['Cleared', 'When recirculation ends, or the sequence ends with no recirculation', 'When pH recirculation ends'] },
          ],
        },
      },
      {
        id: 'power',
        title: 'If power drops mid-cycle',
        accent: 'warn',
        paragraphs: [
          'With no power, the pumps stop. On boot, the Core clears RAM state, turns outputs off, and checks for an open plan in NVS. If one exists, it computes remaining = planned − delivered and resumes only that.',
        ],
        steps: [
          { title: 'Between pulses or between nutrients', body: 'Resume is clean. Closed chunks are already in NVS.' },
          { title: 'Mid-pulse while ON', body: 'That chunk is not counted: the ledger only adds on OFF. After reboot, that chunk is dosed again. Overdose can be up to ~1 pulse_ml.' },
          { title: 'During recirculation', body: 'Only recirculation resumes. Already closed dose is not repeated.' },
          { title: 'No calibrated flow on resume', body: 'The open plan is kept, but that relay does not resume until ml/s is valid.' },
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'The weak link in the ledger',
            body: 'A half-finished pulse leaves physical liquid unaccounted for. The system does not guess how many ml left before the cut: it only knows closed chunks.',
          },
        ],
      },
      {
        id: 'learn',
        title: 'K learning after a cut',
        accent: 'ph',
        paragraphs: [
          'A broken cycle is not a learning cycle. On resume, both EC and pH skip the K update.',
        ],
        table: {
          headers: ['Loop', 'What it does on resume', 'Effect'],
          rows: [
            { cells: ['EC', 'Sets ecGainLearnPending to false', 'When the sequence closes, K is not updated'] },
            { cells: ['pH', 'Sets phDoseSkipLearn_ to true', 'After recirculation, acid/base K is not learned'] },
          ],
        },
        bullets: [
          'The EC or pH from before the cut is no longer a reliable “before”.',
          'The resumed dose may not be the original full plan (especially if a pulse was cut mid-way).',
          'The next clean cycle, without a cut, can learn K again as usual.',
        ],
      },
      {
        id: 'operator',
        title: 'What the operator should do',
        accent: 'danger',
        bullets: [
          'After a reboot mid-Auto, check serial or operation state: it should show dose or recirculation resume.',
          'If the cut happened mid-pulse, expect a possible excess of up to one pulse_ml and confirm EC/pH before arming another large correction.',
          'Do not wipe the NVS plan by hand to “force idle” while a pump could still resume: disarm Auto first and confirm outputs are OFF.',
          'Calibrate flow. Without real ml/s, the ledger counts time, not liquid.',
        ],
      },
    ],
    prev: { href: '/support/falhas', label: 'When something fails' },
    next: { href: '/support/limites', label: 'Bottlenecks and weak links' },
    help,
  },

  limites: {
    slug: 'limites',
    title: 'Bottlenecks and weak links',
    subtitle: 'Where the system slows down, and which link breaks the rest',
    breadcrumb: 'Limits',
    sections: [
      {
        id: 'chain',
        title: 'The chain, from probe to plant',
        accent: 'brand',
        layers: [
          { title: '1. Probe and cable', body: 'pH/temperature over Modbus, analog EC, levels through the expander, flow by pulses. If this link lies, everything above it lies with it.', accent: 'ph' },
          { title: '2. Core', body: 'Reads, decides Auto EC/pH, runs rules and talks to the Atlas units. It is the only source of truth on the plant.', accent: 'ec' },
          { title: '3. Atlas', body: 'Moves relays over local radio. Without the link, the order does not arrive even if the dashboard asked for it.', accent: 'wait' },
          { title: '4. Network and cloud', body: 'Wi-Fi, MQTT, bridge and database. They are for seeing and commanding. They do not replace the Core.', accent: 'brand' },
          { title: '5. Web and HMI', body: 'They display and configure. A correct screen does not correct a wrong probe.', accent: 'neutral' },
        ],
      },
      {
        id: 'bottlenecks',
        title: 'Bottlenecks',
        accent: 'warn',
        table: {
          headers: ['Bottleneck', 'How it shows', 'What eases it'],
          rows: [
            { cells: ['One Core per installation', 'The whole plant depends on that unit', 'Do not split the same decision across screens'] },
            { cells: ['Shared Modbus bus', 'A timeout or invalid reply drops pH and temperature', 'Short cable, correct A/B, stable power'] },
            { cells: ['Radio to the Atlas units', 'Relay requested and not executed', 'Atlas online, same coverage, no blind restarts'] },
            { cells: ['MQTT and a single bridge', 'Dashboard lag, or commands that do not return', 'Confirm broker, bridge and sample time'] },
            { cells: ['Core memory', 'Restarts or links that drop under load', 'Do not treat a restart as a probe failure'] },
            { cells: ['Stale typing', 'The web says recirculation is ready and the Core does not have it', 'Save typing again and read the Core state'] },
          ],
        },
      },
      {
        id: 'weak',
        title: 'The weakest link today',
        accent: 'danger',
        paragraphs: [
          'The chain breaks first where a false reading can still look like a useful number, or where an output stays on because nobody published the final state.',
        ],
        bullets: [
          'Unstable Modbus pH: without a valid pH there is no honest Auto pH, and water temperature also depends on that link.',
          'Levels offline: the interlock blocks the dose, which is correct, but the plant cannot run automatically until the probes return.',
          'Recirculation and level are different gates. Folding them into one sentence makes the operator believe “all OK” authorizes dosing.',
          'A spinning pump does not prove the nutrient arrived. Without a test dose, history can record a success the tank never received.',
          'The dashboard can keep showing the last good value after the probe has already failed. Sample time is part of the measurement.',
          'A half-finished pulse from a power cut is not in the ledger: on resume that chunk can repeat (up to ~1 pulse_ml). Detail in Pulses and power loss.',
          'The default firmware build relaxes extra sensor interlocks. While that build stays on the plant, the chain depends on the operator not dosing from a reading the system still accepts on the bench.',
          'Emergency shutoff of a stuck output still depends on a person. This is not a UI detail: it is the link to close before autonomous dosing is treated as full confidence.',
        ],
      },
      {
        id: 'use',
        title: 'How to use this page',
        accent: 'neutral',
        paragraphs: [
          'If you are starting up, go back to How to start. If a dose must not happen, use Operating safety. If it already failed, use When something fails. If the cut was mid Auto EC/pH, use Pulses and power loss.',
        ],
      },
    ],
    prev: { href: '/support/dosagem', label: 'Pulses and power loss' },
    next: { href: '/support/arquitetura', label: 'Architecture' },
    help,
  },
};
