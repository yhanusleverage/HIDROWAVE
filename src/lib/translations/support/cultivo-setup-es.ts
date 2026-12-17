import type { DocsPageContent } from '../docs/types';

const help = {
  title: '¿Necesitas más ayuda?',
  body: 'Para soporte comercial, instalación asistida o capacitación, consulta nuestros planes.',
  emailLabel: 'Email',
  email: 'suporte@hydrowave.com',
  plansLabel: 'Ver planes y servicios',
  plansHref: '/planos',
};

export const cultivoSetupEs: Record<'plataforma' | 'funcoes' | 'auto', DocsPageContent> = {
  plataforma: {
    slug: 'plataforma',
    title: 'Primera configuración',
    subtitle: 'Del wizard de la pantalla HMI al primer acceso en la web',
    breadcrumb: 'Primera configuración',
    sections: [
      {
        id: 'pieces',
        title: 'Qué piezas tienes',
        accent: 'brand',
        paragraphs: [
          'HydroWave se compone de un controlador (el “cerebro” junto al tanque), una pantalla local (HMI), módulos de bombas, sondas en el agua y la web en la nube para ver y configurar a distancia.',
          'La primera vez, la pantalla te guía. Después puedes ajustar casi todo desde la web o desde Ajustes en la HMI.',
        ],
      },
      {
        id: 'wizard',
        title: 'Wizard en la HMI (primera vez)',
        accent: 'wait',
        paragraphs: [
          'Con energía, la pantalla arranca el asistente. Usa Continuar o Saltar cuando el paso lo permita.',
        ],
        steps: [
          { title: 'Bienvenida e idioma', body: 'Elige el idioma de la pantalla.' },
          { title: 'Reservorio', body: 'Indica el volumen del tanque. Ese dato alimenta Auto EC/pH y la mezcla.' },
          { title: 'Zona horaria', body: 'Elige ciudad o región. Sirve para horarios y agendamientos. Puedes saltar y configurar después.' },
          { title: 'Wi‑Fi (paso 4/5)', body: 'Red 2.4 GHz, nombre y clave. En el wizard este paso aún es borrador: no envía todo al controlador hasta el paso siguiente.' },
          { title: 'Perfil del dispositivo (paso 5/5)', body: 'Email, nombre y ubicación. Al Continuar o Saltar se confirma red + perfil juntos hacia el controlador.' },
          { title: 'Listo → Monitoring', body: 'La pantalla pasa a la vista de cultivo. El asistente no vuelve en los reinicios normales.' },
        ],
        callouts: [
          {
            variant: 'info',
            title: 'Sin pantalla',
            body: 'Si no hay HMI, el controlador puede abrir un punto de acceso temporal (red de setup) para la primera configuración. Con HMI, el wizard es el camino preferido.',
          },
        ],
      },
      {
        id: 'after',
        title: 'Después del wizard',
        accent: 'ec',
        bullets: [
          'En Ajustes de la HMI puedes cambiar Wi‑Fi, idioma, zona horaria y brillo.',
          'El menú Controle / Reservorio permite corregir el volumen del tanque.',
          'Reset de fábrica en la HMI borra la configuración local y pide al controlador un reset de sistema: el wizard vuelve a empezar.',
        ],
      },
      {
        id: 'web',
        title: 'Primera vez en la web',
        accent: 'ph',
        steps: [
          { title: 'Entra con tu cuenta', body: 'Usa el mismo correo que registraste en el perfil del dispositivo cuando puedas.' },
          { title: 'Selecciona el Core', body: 'En la barra superior elige tu controlador. Sin ese paso, tipagem y Auto no saben a qué planta hablan.' },
          { title: 'Confirma que está online', body: 'Mira la hora de la última lectura. Online con lectura vieja no es lo mismo que midiendo ahora.' },
          { title: 'Sigue Cómo empezar', body: 'Sensores, nombrar bombas, calibrar y solo entonces Auto.' },
        ],
      },
      {
        id: 'hmi-web',
        title: 'HMI y web: mismos conceptos',
        accent: 'neutral',
        paragraphs: [
          'La HMI es la ventana junto al tanque. La web es la misma planta vista desde el navegador. Setpoints, Auto, tipagem y reglas deben coincidir con lo que el controlador guardó, no solo con lo que una pantalla “cree” haber enviado.',
        ],
        table: {
          headers: ['En la HMI', 'En la web', 'Para qué'],
          rows: [
            { cells: ['Monitoring', 'Dashboard', 'Ver pH, EC, nivel y estado'] },
            { cells: ['Controle Auto', 'Automatización → EC / pH', 'Setpoint, Auto, pulsos, consumo 24 h'] },
            { cells: ['Regras / hub de reglas', 'Automatización → Procedimientos / Motor', 'Tipagem y reglas'] },
            { cells: ['Ajuste Wi‑Fi', 'Dispositivos / online', 'Red y presencia'] },
          ],
        },
      },
    ],
    prev: { href: '/support', label: 'Start Here' },
    next: { href: '/support/comecar', label: 'Cómo empezar' },
    help,
  },

  funcoes: {
    slug: 'funcoes',
    title: 'Funciones y reglas',
    subtitle: 'Cómo indicar bombas, tipagem y reglas simples — en la web y en la HMI',
    breadcrumb: 'Funciones y reglas',
    sections: [
      {
        id: 'idea',
        title: 'La idea en una frase',
        accent: 'brand',
        paragraphs: [
          'Primero le dices al sistema qué bomba hace qué (tipagem). Eso crea una función fija. Luego activas esa función en el Motor de reglas cuando quieras que trabaje sola.',
          'Sin tipagem, el Auto no sabe cuál bomba mezcla. Sin activar la regla, la tipagem solo “nombra” — no enciende sola.',
        ],
      },
      {
        id: 'roles',
        title: 'Funciones fijas del tanque',
        accent: 'ec',
        table: {
          headers: ['Función', 'Qué hace', 'Cuándo usarla'],
          rows: [
            { cells: ['Recirculación continua', 'Mantiene la bomba de mezcla', 'Cultivo diario; Auto EC/pH necesita mezcla'] },
            { cells: ['Llenado hasta alto', 'Abre llenado hasta nivel alto', 'Tras drenaje o para recuperar nivel'] },
            { cells: ['Drenaje hasta vacío', 'Vacía el tanque', 'Cambio de solución o limpieza'] },
            { cells: ['Recarga hasta alto', 'Rellena después de un drenaje', 'Ciclo de renovación del agua'] },
          ],
        },
        callouts: [
          {
            variant: 'warning',
            title: 'Dos “recirculaciones” distintas',
            body: 'La bomba de recirculación continua es la tipagem. El “tiempo de recirculación” del Auto EC/pH es solo la espera de mezcla después de una dosis. No son lo mismo.',
          },
        ],
      },
      {
        id: 'how-type',
        title: 'Cómo tipar (web o HMI)',
        accent: 'wait',
        steps: [
          { title: 'Identifica el módulo de bombas', body: 'Dale un nombre amigable al Atlas/caja de relés.' },
          { title: 'Elige la función', body: 'Por ejemplo Recirculación continua.' },
          { title: 'Elige el relé', body: 'La bomba física correcta.' },
          { title: 'Guardar tipagem', body: 'El controlador guarda cuál bomba es cuál y prepara la regla (normalmente inactiva).' },
          { title: 'Activar en el Motor', body: 'Solo entonces la recirculación continua (u otra función) corre sola.' },
        ],
      },
      {
        id: 'rules',
        title: 'Cómo funcionan las reglas (simple)',
        accent: 'ph',
        paragraphs: [
          'Una regla es: “cuando pase esto, haz aquello”. Puede ser una función tipada, una regla simple (condición + acción) o un procedimiento con varios pasos (llenar, esperar, drenar…).',
        ],
        bullets: [
          'Tipagem = nombre fijo de una bomba para un trabajo hidráulico.',
          'Regla activa = el Motor puede ejecutarla.',
          'Procedimiento = secuencia ordenada (pasos), útil para cambio de solución.',
          'Agendamiento = dispara a una hora; no sustituye tipar la recirculación continua.',
        ],
      },
      {
        id: 'web-hmi',
        title: 'Dónde lo ves',
        accent: 'neutral',
        table: {
          headers: ['Acción', 'Web', 'HMI'],
          rows: [
            { cells: ['Tipar FILL / drenaje / recirculación', 'Automatización → Procedimientos / tipagem', 'Hub de reglas / tipagem'] },
            { cells: ['Activar o pausar regla', 'Motor de reglas', 'Lista de reglas'] },
            { cells: ['Probar bomba a mano', 'Mando manual / dispositivos', 'Controle manual'] },
          ],
        },
        paragraphs: [
          'Si la web dice “tipada” y el Auto sigue pausado por recirculación, vuelve a guardar la tipagem y mira el estado del controlador (badge de recirculación), no solo la pantalla de tipagem.',
        ],
      },
    ],
    prev: { href: '/support/comecar', label: 'Cómo empezar' },
    next: { href: '/support/auto', label: 'Auto EC/pH en la práctica' },
    help,
  },

  auto: {
    slug: 'auto',
    title: 'Auto EC/pH en la práctica',
    subtitle: 'Malha fechada, sondas, recirculación tras la dosis y consumo 24 h — en lenguaje de tanque',
    breadcrumb: 'Auto EC/pH',
    sections: [
      {
        id: 'loop',
        title: 'Malha fechada, sin fórmulas',
        accent: 'brand',
        paragraphs: [
          'El Auto mira la lectura (pH o EC), la compara con el valor que quieres, y si hace falta dosifica un poco, espera a que el tanque mezcle, y vuelve a mirar. Eso es la malha fechada: medir → decidir → actuar → mezclar → medir otra vez.',
        ],
        steps: [
          { title: 'Objetivo', body: 'Setpoint de EC o de pH, con una tolerancia (banda muerta). Dentro de la banda, no dosea.' },
          { title: 'Dosis en pedazos', body: 'No echa todo de una vez: chorros pequeños según el tamaño de pulso y el caudal calibrado.' },
          { title: 'Mezcla', body: 'Después de dosificar, espera el tiempo de recirculación (mezcla) antes de confiar en la nueva lectura.' },
          { title: 'Candado', body: 'Sin candado de dosificación armado, no inicia un ciclo nuevo.' },
        ],
      },
      {
        id: 'probes',
        title: 'Sondas: la base del Auto',
        accent: 'ph',
        bullets: [
          'pH y temperatura deben responder de forma estable. Sin pH válido, no uses Auto pH.',
          'EC debe ser reciente y coherente con el agua del tanque.',
          'Nivel real: sin agua suficiente, el Auto pausa (correcto).',
          'Calibra las sondas. Número sin calibrar no es medida.',
          'Sondas en flujo: agua quieta lee el pasado.',
        ],
      },
      {
        id: 'recirc',
        title: 'Recirculación: dos papeles',
        accent: 'ec',
        table: {
          headers: ['Tipo', 'Qué es', 'Dónde se configura'],
          rows: [
            { cells: ['Bomba de recirculación continua', 'Mezcla el tanque todo el tiempo (o por regla)', 'Tipagem → activar regla'] },
            { cells: ['Tiempo de recirculación del Auto', 'Espera después de una dosis para homogenizar', 'Auto EC / Auto pH (web o HMI)'] },
          ],
        },
        paragraphs: [
          'Para que el Auto dose con confianza necesitas ambos: la bomba tipada y encendida cuando toca, y un tiempo de mezcla suficiente tras cada dosis.',
        ],
      },
      {
        id: 'consumo',
        title: 'Consumo 24 h (simple)',
        accent: 'wait',
        paragraphs: [
          'Las plantas consumen nutrientes y el pH se mueve a lo largo del día. “Consumo 24 h” es una capa que mira esa deriva en una ventana de tiempo, no solo la foto del instante.',
        ],
        bullets: [
          'Con consumo 24 h activo, el Auto puede forzar una corrección cuando el consumo del día lo pide, además del setpoint instantáneo.',
          'Úsalo cuando el cultivo “come” de forma continua y no quieres esperar a que el EC o el pH se salgan mucho de la banda.',
          'No sustituye calibración, tipagem ni nivel. Si las sondas mienten, el consumo 24 h también miente.',
          'En la web suele estar junto a Agresividad en Auto EC / Auto pH; en la HMI, en Controle Auto.',
        ],
      },
      {
        id: 'aggressiveness',
        title: 'Agresividad',
        accent: 'warn',
        paragraphs: [
          'La agresividad limita qué tan grande puede ser el paso de corrección. Más baja = más suave y lenta. Más alta = corrige más fuerte. Empieza bajo en un tanque nuevo y sube solo si el ciclo es estable.',
        ],
      },
      {
        id: 'where',
        title: 'Dónde configurar (web y HMI)',
        accent: 'neutral',
        table: {
          headers: ['Qué', 'Web', 'HMI'],
          rows: [
            { cells: ['Setpoint y tolerancia', 'Automatización → EC / pH', 'Controle Auto'] },
            { cells: ['Auto ON/OFF y candado', 'Mismos paneles', 'Controle Auto'] },
            { cells: ['Pulsos y tiempo de mezcla', 'Parámetros de ciclo', 'Controle Auto'] },
            { cells: ['Consumo 24 h y agresividad', 'Agresividad y Consumo 24 h', 'Controle Auto'] },
            { cells: ['Plan de nutrientes (EC)', 'Tabla de nutrientes + calibración', 'Calibración / bombas'] },
          ],
        },
        callouts: [
          {
            variant: 'tip',
            title: 'Orden práctico',
            body: 'Sondas OK → tipagem de recirculación activada → calibrar bombas → setpoint → candado → Auto. Consumo 24 h solo cuando el ciclo básico ya es estable.',
          },
        ],
      },
    ],
    prev: { href: '/support/funcoes', label: 'Funciones y reglas' },
    next: { href: '/support/seguranca', label: 'Operar con seguridad' },
    help,
  },
};
