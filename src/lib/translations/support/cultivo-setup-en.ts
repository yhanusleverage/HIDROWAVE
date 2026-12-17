import type { DocsPageContent } from '../docs/types';

const help = {
  title: 'Need more help?',
  body: 'For commercial support, assisted installation, or training, see our plans.',
  emailLabel: 'Email',
  email: 'suporte@hydrowave.com',
  plansLabel: 'View plans and services',
  plansHref: '/planos',
};

export const cultivoSetupEn: Record<'plataforma' | 'funcoes' | 'auto', DocsPageContent> = {
  plataforma: {
    slug: 'plataforma',
    title: 'First setup',
    subtitle: 'From the HMI wizard to your first web login',
    breadcrumb: 'First setup',
    sections: [
      {
        id: 'pieces',
        title: 'What pieces you have',
        accent: 'brand',
        paragraphs: [
          'HydroWave has a controller (the “brain” by the tank), a local display (HMI), pump modules, probes in the water, and the cloud web app to view and configure remotely.',
          'The first time, the display guides you. After that you can change almost everything from the web or from Settings on the HMI.',
        ],
      },
      {
        id: 'wizard',
        title: 'HMI wizard (first time)',
        accent: 'wait',
        paragraphs: [
          'With power on, the display starts the assistant. Use Continue or Skip when the step allows.',
        ],
        steps: [
          { title: 'Welcome and language', body: 'Choose the display language.' },
          { title: 'Reservoir', body: 'Enter tank volume. That value feeds Auto EC/pH and mixing.' },
          { title: 'Time zone', body: 'Pick city or region. Used for schedules. You can skip and set it later.' },
          { title: 'Wi‑Fi (step 4/5)', body: '2.4 GHz network, name and password. In the wizard this step is still a draft: it does not send everything to the controller until the next step.' },
          { title: 'Device profile (step 5/5)', body: 'Email, name and location. Continue or Skip commits network + profile together to the controller.' },
          { title: 'Ready → Monitoring', body: 'The display moves to the grow view. The wizard does not return on normal restarts.' },
        ],
        callouts: [
          {
            variant: 'info',
            title: 'No display',
            body: 'Without an HMI, the controller can open a temporary access point (setup network) for first configuration. With an HMI, the wizard is the preferred path.',
          },
        ],
      },
      {
        id: 'after',
        title: 'After the wizard',
        accent: 'ec',
        bullets: [
          'In HMI Settings you can change Wi‑Fi, language, time zone and brightness.',
          'Controle / Reservoir lets you correct tank volume.',
          'Factory reset on the HMI clears local config and asks the controller for a system reset: the wizard starts again.',
        ],
      },
      {
        id: 'web',
        title: 'First time on the web',
        accent: 'ph',
        steps: [
          { title: 'Sign in', body: 'Use the same email as the device profile when you can.' },
          { title: 'Select the Core', body: 'In the top bar choose your controller. Without that, typing and Auto do not know which plant to talk to.' },
          { title: 'Confirm it is online', body: 'Check the time of the last reading. Online with a stale reading is not the same as measuring now.' },
          { title: 'Follow How to start', body: 'Sensors, name pumps, calibrate, then Auto.' },
        ],
      },
      {
        id: 'hmi-web',
        title: 'HMI and web: same ideas',
        accent: 'neutral',
        paragraphs: [
          'The HMI is the window by the tank. The web is the same plant in the browser. Setpoints, Auto, typing and rules must match what the controller stored, not only what a screen thinks it sent.',
        ],
        table: {
          headers: ['On the HMI', 'On the web', 'For'],
          rows: [
            { cells: ['Monitoring', 'Dashboard', 'See pH, EC, level and status'] },
            { cells: ['Controle Auto', 'Automation → EC / pH', 'Setpoint, Auto, pulses, 24 h consumption'] },
            { cells: ['Rules hub', 'Automation → Procedures / Engine', 'Typing and rules'] },
            { cells: ['Wi‑Fi settings', 'Devices / online', 'Network and presence'] },
          ],
        },
      },
    ],
    prev: { href: '/support', label: 'Start Here' },
    next: { href: '/support/comecar', label: 'How to start' },
    help,
  },

  funcoes: {
    slug: 'funcoes',
    title: 'Functions and rules',
    subtitle: 'How to assign pumps, typing and simple rules — on web and HMI',
    breadcrumb: 'Functions and rules',
    sections: [
      {
        id: 'idea',
        title: 'The idea in one sentence',
        accent: 'brand',
        paragraphs: [
          'First tell the system which pump does what (typing). That creates a fixed function. Then enable that function in the rule engine when you want it to run on its own.',
          'Without typing, Auto does not know which pump mixes. Without enabling the rule, typing only “names” — it does not turn on by itself.',
        ],
      },
      {
        id: 'roles',
        title: 'Fixed tank functions',
        accent: 'ec',
        table: {
          headers: ['Function', 'What it does', 'When to use'],
          rows: [
            { cells: ['Continuous recirculation', 'Keeps the mix pump running', 'Daily grow; Auto EC/pH needs mix'] },
            { cells: ['Fill to high', 'Opens fill until high level', 'After drain or to recover level'] },
            { cells: ['Drain to empty', 'Empties the tank', 'Solution change or cleaning'] },
            { cells: ['Recharge to high', 'Refills after a drain', 'Water renewal cycle'] },
          ],
        },
        callouts: [
          {
            variant: 'warning',
            title: 'Two different “recirculations”',
            body: 'The continuous recirculation pump is typing. Auto EC/pH “recirculation time” is only the mix wait after a dose. They are not the same.',
          },
        ],
      },
      {
        id: 'how-type',
        title: 'How to type (web or HMI)',
        accent: 'wait',
        steps: [
          { title: 'Identify the pump module', body: 'Give the Atlas/relay box a friendly name.' },
          { title: 'Choose the function', body: 'For example Continuous recirculation.' },
          { title: 'Choose the relay', body: 'The correct physical pump.' },
          { title: 'Save typing', body: 'The controller stores which pump is which and prepares the rule (usually inactive).' },
          { title: 'Enable in the Engine', body: 'Only then continuous recirculation (or another function) runs on its own.' },
        ],
      },
      {
        id: 'rules',
        title: 'How rules work (simple)',
        accent: 'ph',
        paragraphs: [
          'A rule is: “when this happens, do that.” It can be a typed function, a simple rule (condition + action), or a procedure with several steps (fill, wait, drain…).',
        ],
        bullets: [
          'Typing = fixed pump name for a hydraulic job.',
          'Active rule = the Engine may run it.',
          'Procedure = ordered sequence (steps), useful for solution changes.',
          'Schedule = fires at a time; it does not replace typing continuous recirculation.',
        ],
      },
      {
        id: 'web-hmi',
        title: 'Where you see it',
        accent: 'neutral',
        table: {
          headers: ['Action', 'Web', 'HMI'],
          rows: [
            { cells: ['Type FILL / drain / recirculation', 'Automation → Procedures / typing', 'Rules hub / typing'] },
            { cells: ['Enable or pause a rule', 'Rule engine', 'Rules list'] },
            { cells: ['Test a pump by hand', 'Manual control / devices', 'Manual control'] },
          ],
        },
        paragraphs: [
          'If the web says “typed” and Auto stays paused for recirculation, save typing again and read the controller state (recirculation badge), not only the typing screen.',
        ],
      },
    ],
    prev: { href: '/support/comecar', label: 'How to start' },
    next: { href: '/support/auto', label: 'Auto EC/pH in practice' },
    help,
  },

  auto: {
    slug: 'auto',
    title: 'Auto EC/pH in practice',
    subtitle: 'Closed loop, probes, post-dose mix and 24 h consumption — in tank language',
    breadcrumb: 'Auto EC/pH',
    sections: [
      {
        id: 'loop',
        title: 'Closed loop, no formulas',
        accent: 'brand',
        paragraphs: [
          'Auto reads pH or EC, compares it to the value you want, and if needed doses a little, waits for the tank to mix, then reads again. That is the closed loop: measure → decide → act → mix → measure again.',
        ],
        steps: [
          { title: 'Target', body: 'EC or pH setpoint, with a tolerance (dead band). Inside the band, it does not dose.' },
          { title: 'Dose in chunks', body: 'It does not dump everything at once: small shots from pulse size and calibrated flow.' },
          { title: 'Mix', body: 'After dosing, it waits recirculation (mix) time before trusting the new reading.' },
          { title: 'Lock', body: 'Without the dosing lock armed, it does not start a new cycle.' },
        ],
      },
      {
        id: 'probes',
        title: 'Probes: the base of Auto',
        accent: 'ph',
        bullets: [
          'pH and temperature must answer stably. Without valid pH, do not use Auto pH.',
          'EC must be fresh and match tank water.',
          'Real level: without enough water, Auto pauses (correct).',
          'Calibrate probes. An uncalibrated number is not a measurement.',
          'Probes in flow: still water reads the past.',
        ],
      },
      {
        id: 'recirc',
        title: 'Recirculation: two roles',
        accent: 'ec',
        table: {
          headers: ['Type', 'What it is', 'Where you set it'],
          rows: [
            { cells: ['Continuous recirculation pump', 'Mixes the tank all the time (or by rule)', 'Typing → enable rule'] },
            { cells: ['Auto recirculation time', 'Wait after a dose to homogenize', 'Auto EC / Auto pH (web or HMI)'] },
          ],
        },
        paragraphs: [
          'For Auto to dose with confidence you need both: the pump typed and on when needed, and enough mix time after each dose.',
        ],
      },
      {
        id: 'consumo',
        title: '24 h consumption (simple)',
        accent: 'wait',
        paragraphs: [
          'Plants consume nutrients and pH drifts through the day. “24 h consumption” looks at that drift over a time window, not only the snapshot of the moment.',
        ],
        bullets: [
          'With 24 h consumption on, Auto can force a correction when the day’s consumption asks for it, beyond the instant setpoint.',
          'Use it when the crop “eats” continuously and you do not want to wait for EC or pH to leave the band a lot.',
          'It does not replace calibration, typing or level. If probes lie, 24 h consumption lies too.',
          'On the web it usually sits with Aggressiveness in Auto EC / Auto pH; on the HMI, in Controle Auto.',
        ],
      },
      {
        id: 'aggressiveness',
        title: 'Aggressiveness',
        accent: 'warn',
        paragraphs: [
          'Aggressiveness limits how large a correction step can be. Lower = gentler and slower. Higher = stronger corrections. Start low on a new tank and raise only if the cycle is stable.',
        ],
      },
      {
        id: 'where',
        title: 'Where to configure (web and HMI)',
        accent: 'neutral',
        table: {
          headers: ['What', 'Web', 'HMI'],
          rows: [
            { cells: ['Setpoint and tolerance', 'Automation → EC / pH', 'Controle Auto'] },
            { cells: ['Auto ON/OFF and lock', 'Same panels', 'Controle Auto'] },
            { cells: ['Pulses and mix time', 'Cycle parameters', 'Controle Auto'] },
            { cells: ['24 h consumption and aggressiveness', 'Aggressiveness and 24 h Consumption', 'Controle Auto'] },
            { cells: ['Nutrient plan (EC)', 'Nutrient table + calibration', 'Calibration / pumps'] },
          ],
        },
        callouts: [
          {
            variant: 'tip',
            title: 'Practical order',
            body: 'Probes OK → recirculation typing enabled → calibrate pumps → setpoint → lock → Auto. Turn on 24 h consumption only when the basic cycle is already stable.',
          },
        ],
      },
    ],
    prev: { href: '/support/funcoes', label: 'Functions and rules' },
    next: { href: '/support/seguranca', label: 'Operate safely' },
    help,
  },
};
