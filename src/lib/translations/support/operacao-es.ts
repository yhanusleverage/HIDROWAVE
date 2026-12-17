import type { DocsPageContent } from '../docs/types';

const help = {
  title: '¿Necesitas más ayuda?',
  body: 'Para soporte comercial, instalación asistida o capacitación, consulta nuestros planes.',
  emailLabel: 'Email',
  email: 'suporte@hydrowave.com',
  plansLabel: 'Ver planes y servicios',
  plansHref: '/planos',
};

export const operacaoEs: Record<'comecar' | 'seguranca' | 'falhas' | 'dosagem' | 'limites', DocsPageContent> = {
  comecar: {
    slug: 'comecar',
    title: 'Cómo empezar',
    subtitle: 'Orden de puesta en marcha del tanque: sensores, red, bombas y Auto al final',
    breadcrumb: 'Cómo empezar',
    sections: [
      {
        id: 'order',
        title: 'El orden importa',
        accent: 'brand',
        paragraphs: [
          'No enciendas Auto EC o Auto pH “para ver qué pasa”. Primero el controlador con energía, después confirma que pH, EC, temperatura y nivel leen bien, después la red y la pantalla, después indica qué bomba es cuál, calibra, y solo al final activa el Auto.',
          'Si el Auto está encendido con tanque bajo, sin recirculación o con lectura dudosa, el sistema debe pausar la dosis. Esa pausa es correcta: no es un error de la pantalla.',
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'No actives Auto en el primer arranque',
            body: 'Deja Auto EC y Auto pH apagados hasta ver EC, pH y temperatura estables, y hasta que el nivel deje de mostrar 0/4 sin agua en el tanque.',
          },
        ],
      },
      {
        id: 'power',
        title: '1. Energía y bombas',
        accent: 'warn',
        paragraphs: [
          'El controlador y los módulos de relé tienen su propia fuente. Las bombas y válvulas van en el contacto del relé, dimensionado a tu red.',
          'En bombas y motores, el relé se elige por la corriente de arranque, no solo por la de marcha. El arranque es lo más exigente para el contacto.',
        ],
        bullets: [
          'Controlador seco, lejos de goteo y de concentrado.',
          'No mezclar cables de potencia con los de sensores.',
          'Si una bomba no arranca o el relé calienta, revisa el dimensionado antes de forzar Auto.',
        ],
      },
      {
        id: 'sensors',
        title: '2. Sensores antes del Auto',
        accent: 'ph',
        steps: [
          { title: 'pH y temperatura', body: 'La sonda debe responder con valores estables. Si pH o temperatura salen en blanco o saltan sin sentido, no actives Auto pH.' },
          { title: 'EC', body: 'La EC debe estabilizarse en el tanque. No decidas una dosis solo porque hay un número: mira si la lectura es reciente y coherente con el agua.' },
          { title: 'Nivel del tanque', body: 'Las sondas de nivel deben estar trabajando. Sin nivel real, la dosificación automática se bloquea (y debe bloquearse).' },
          { title: 'Dilución', body: 'Si usas dilución automática, el caudalímetro solo cuenta cuando hay drenaje/llenado. Sin flujo real, no des por terminada la dilución.' },
        ],
      },
      {
        id: 'network',
        title: '3. Red, nube y pantalla',
        accent: 'wait',
        steps: [
          { title: 'Wi-Fi 2.4 GHz', body: 'El controlador no usa 5 GHz. En la pantalla local: busca la red, clave y perfil de la nube.' },
          { title: 'Dispositivo en línea', body: 'El equipo debe aparecer online. Una lectura vieja no es una lectura actual: mira la hora de la última muestra.' },
          { title: 'Pantalla local', body: 'La HMI muestra lo que el controlador ya midió. Si solo ves EC y falta pH o temperatura, el problema está en la sonda o en el enlace, no en el dibujo del gráfico.' },
        ],
      },
      {
        id: 'typing',
        title: '4. Nombrar bombas y calibrar',
        accent: 'ec',
        steps: [
          { title: 'Indicar la recirculación', body: 'Dile al sistema cuál bomba mezcla el tanque. Sin eso, Auto EC/pH no tiene mezcla confiable.' },
          { title: 'Calibrar bombas', body: 'Tiempo fijo, volumen recogido, ml por segundo. Una dosis calculada con caudal inventado no es una dosis.' },
          { title: 'Calibrar pH y EC', body: 'pH en dos puntos. EC con solución patrón. Sonda sucia o seca da un número, no una medida.' },
          { title: 'Probar a mano', body: 'Enciende recirculación, llenado y drenaje desde el mando manual y confirma que mueve la bomba correcta.' },
        ],
      },
      {
        id: 'auto',
        title: '5. Activar Auto al final',
        accent: 'brand',
        paragraphs: [
          'Con sensores buenos, nivel real, recirculación indicada y bombas calibradas, arma el candado de dosificación y activa Auto EC o Auto pH. Sin candado, el Auto no inicia un ciclo nuevo.',
          'El primer ciclo debe mostrar dosis, espera de mezcla y una lectura nueva. Si dice dosificación bloqueada por nivel, no fuerces: llena o revisa las sondas y deja que se libere solo.',
        ],
      },
    ],
    prev: { href: '/support/plataforma', label: 'Primera configuración' },
    next: { href: '/support/funcoes', label: 'Funciones y reglas' },
    help,
  },

  seguranca: {
    slug: 'seguranca',
    title: 'Operar con seguridad',
    subtitle: 'Cuándo el Auto no dosa, y qué debes seguir mirando en la planta',
    breadcrumb: 'Operar con seguridad',
    sections: [
      {
        id: 'principle',
        title: 'La dosis espera a que el tanque esté listo',
        accent: 'danger',
        paragraphs: [
          'Una dosis “correcta” en el momento incorrecto sigue siendo un riesgo. HydroWave pausa Auto EC y Auto pH cuando el nivel no es válido, cuando hay dilución o un procedimiento de tanque en curso, o cuando la recirculación no está lista.',
          'Recirculación lista y nivel suficiente son dos cosas distintas. La bomba puede estar encendida y la dosificación seguir bloqueada porque el tanque está vacío. “Recirculación OK” no autoriza dosificar.',
        ],
      },
      {
        id: 'gates',
        title: 'Por qué el Auto no dosa',
        accent: 'warn',
        table: {
          headers: ['Situación', 'Qué hace el sistema', 'Qué hacer tú'],
          rows: [
            { cells: ['Tanque bajo o nivel sin lectura real', 'Pausa Auto EC/pH', 'No forzar. Revisar agua y sondas de nivel'] },
            { cells: ['No se indicó la bomba de recirculación', 'Pausa la dosificación', 'Indicar cuál bomba mezcla y guardar'] },
            { cells: ['Recirculación apagada', 'Pausa la dosificación', 'Encender la mezcla o la regla que la mantiene'] },
            { cells: ['Dilución o procedimiento de tanque en curso', 'Pausa Auto EC/pH', 'Esperar a que termine'] },
            { cells: ['pH o EC dudosos o viejos', 'No usa ese valor para un ciclo nuevo', 'No dosificar a mano con un número viejo'] },
            { cells: ['Candado de dosificación abierto', 'No inicia ciclo nuevo', 'Armar solo cuando la planta esté lista'] },
            { cells: ['Auto apagado', 'Mide, pero no dosa solo', 'Activar solo después de la puesta en marcha'] },
          ],
        },
      },
      {
        id: 'manual',
        title: 'Mando manual',
        accent: 'brand',
        paragraphs: [
          'El mando manual sirve para probar e intervenir. Si una bomba está bloqueada, una regla o el Auto la está usando. Así no hay dos dueños moviendo la misma bomba.',
          'Si necesitas intervenir, para primero la automatización de esa salida. Apagar una regla y dejar la bomba a medias no es un estado seguro.',
        ],
      },
      {
        id: 'operator',
        title: 'Lo que no puedes delegar a la pantalla',
        accent: 'warn',
        bullets: [
          'Confirmar que el líquido salió de verdad. El motor puede girar con tubo suelto, aire o tapado.',
          'No dosificar a ciegas si la lectura parece vieja.',
          'No dejar una bomba “porque el sistema se acordará de apagarla” mientras trabajas en la hidráulica.',
          'Mantener las sondas en flujo. En agua quieta leen el pasado, no el tanque.',
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'Límite honesto',
            body: 'El sistema pausa dosis por nivel, mezcla y procedimientos. Si una bomba se queda encendida por un fallo raro, corta la alimentación de la carga. Confirma siempre en la planta, no solo en el dashboard.',
          },
        ],
      },
    ],
    prev: { href: '/support/auto', label: 'Auto EC/pH en la práctica' },
    next: { href: '/support/falhas', label: 'Cuando algo falla' },
    help,
  },

  falhas: {
    slug: 'falhas',
    title: 'Cuando algo falla',
    subtitle: 'Qué mirar primero, y qué no hacer mientras diagnosticas',
    breadcrumb: 'Cuando algo falla',
    sections: [
      {
        id: 'separate',
        title: 'Tres problemas distintos',
        accent: 'brand',
        paragraphs: [
          'Sensor, red y bomba pueden verse igual en el dashboard: el número no se mueve. No son el mismo problema.',
        ],
        table: {
          headers: ['Qué ves', 'Primera pregunta', 'No hagas esto'],
          rows: [
            { cells: ['pH o temperatura en blanco', '¿La sonda responde?', 'No actives Auto pH'] },
            { cells: ['EC sí, pH no', '¿Llega pH a la pantalla local?', 'No asumas que el tanque está bien solo por la EC'] },
            { cells: ['Nivel 0/4 y dosis bloqueada', '¿Hay agua y las sondas de nivel trabajan?', 'No “simules” nivel en una planta real para desbloquear'] },
            { cells: ['Dashboard quieto, controlador midiendo', '¿La hora de la última lectura es reciente?', 'No reinicies bombas para “despertar” el gráfico'] },
            { cells: ['La regla no mueve la bomba', '¿El módulo de bombas está en línea y la bomba bien indicada?', 'No renombres salidas sin revisar la regla'] },
          ],
        },
      },
      {
        id: 'sensors',
        title: 'Sensores',
        accent: 'ph',
        bullets: [
          'pH o temperatura ausentes: revisar alimentación de la sonda, cable y que el transmisor esté encendido.',
          'pH inestable: sonda seca, burbuja, o agua demasiado limpia. No calibres encima de una lectura que no se asienta.',
          'Nivel siempre vacío o siempre lleno: revisar montaje de las sondas y si el tanque tiene agua de verdad.',
          'EC que no cambia tras una dosis: mezcla parada, línea con aire, o la dosis no llegó al tanque.',
        ],
      },
      {
        id: 'dose',
        title: 'La dosis no llega al tanque',
        accent: 'ec',
        paragraphs: [
          'El sistema puede marcar un giro de bomba como terminado y el líquido no haber salido. Acople flojo, aire, corte irregular o tubo tapado no siempre generan un error en pantalla.',
        ],
        steps: [
          { title: 'Mira la bomba', body: 'Confirma que la salida correcta se encendió.' },
          { title: 'Mira el líquido', body: 'Una dosis de prueba medida vale más que el historial.' },
          { title: 'Mira la mezcla', body: 'Si la EC no sube, puede haber entrado agua o la recirculación puede estar parada.' },
          { title: 'Mira el siguiente intento', body: 'Si el pH no se mueve y el sistema vuelve a dosificar enseguida, falta tiempo de mezcla. Bajar el tamaño de dosis no arregla una lectura tomada demasiado pronto.' },
        ],
      },
      {
        id: 'cloud',
        title: 'Pantalla y nube',
        accent: 'wait',
        bullets: [
          'Wi-Fi conectado no significa lectura al día. Mira la hora de la última muestra.',
          'Si la nube está atrasada, el controlador sigue siendo la verdad de la planta.',
          'Después de un reinicio, confirma que el Auto no empezó a dosificar antes de una lectura nueva.',
        ],
      },
      {
        id: 'stop',
        title: 'Parar con seguridad',
        accent: 'danger',
        steps: [
          { title: 'Apaga Auto', body: 'Auto EC y Auto pH dejan de dosificar. El sistema sigue midiendo.' },
          { title: 'Cierra lo abierto', body: 'Llenado, drenaje y transferencias no deben quedar encendidos porque una regla se detuvo a mitad.' },
          { title: 'Confirma en el tanque', body: 'El dashboard es apoyo. Nivel y flujo se ven en la planta.' },
        ],
      },
      {
        id: 'power-cut',
        title: 'Se fue la luz a mitad de una dosis',
        accent: 'ec',
        paragraphs: [
          'Al volver, el sistema puede retomar lo que faltaba. El detalle está en Si se corta la luz a mitad.',
        ],
      },
    ],
    prev: { href: '/support/seguranca', label: 'Operar con seguridad' },
    next: { href: '/support/dosagem', label: 'Si se corta la luz a mitad' },
    help,
  },

  dosagem: {
    slug: 'dosagem',
    title: 'Si se corta la luz a mitad',
    subtitle: 'Cómo dosifica el Auto en pedazos, y qué pasa si se va la energía',
    breadcrumb: 'Corte de luz',
    sections: [
      {
        id: 'how',
        title: 'La dosis va en pedazos',
        accent: 'ec',
        paragraphs: [
          'Auto EC y Auto pH no “pesan” el líquido en la bomba. Calculan el tiempo de cada chorro con el caudal calibrado (ml por segundo) y el tamaño de pedazo que configuraste.',
          'Ejemplo: faltan 7 ml y cada pedazo es de 2 ml → 2 + 2 + 2 + 1, con una pausa corta entre ellos. Solo cuando un pedazo termina (bomba OFF) el sistema lo da por entregado.',
        ],
        callouts: [
          {
            variant: 'info',
            title: 'Dilución es distinto',
            body: 'En dilución, el caudalímetro cuenta volumen real de drenaje/llenado. En Auto EC/pH, la dosis sigue siendo tiempo × caudal calibrado. Por eso la calibración de la bomba importa.',
          },
        ],
      },
      {
        id: 'ledger',
        title: 'El sistema recuerda lo que faltaba',
        accent: 'brand',
        paragraphs: [
          'Al empezar una dosis, el controlador guarda el plan: cuánto debía echar y cuánto ya terminó. Actualiza ese recuerdo al cerrar cada pedazo y al pasar a recirculación. Cuando la secuencia termina bien, borra el plan.',
        ],
        bullets: [
          'Sirve para EC (varios nutrientes) y para pH (ácido o base).',
          'Si se va la luz, al volver puede continuar desde lo pendiente.',
          'No inventa mililitros: solo conoce los pedazos que ya cerró.',
        ],
      },
      {
        id: 'power',
        title: 'Qué pasa si se corta la energía',
        accent: 'warn',
        paragraphs: [
          'Sin luz, las bombas se apagan. Al reiniciar, el controlador mira si había un plan abierto y retoma solo lo que faltaba.',
        ],
        steps: [
          { title: 'Entre pedazos o entre nutrientes', body: 'Retoma bien. Lo ya cerrado estaba guardado.' },
          { title: 'A mitad de un chorro', body: 'Ese pedazo no se contabilizó. Al volver, puede repetirse. Puede haber un exceso de hasta un pedazo (el tamaño que configuraste).' },
          { title: 'Durante la recirculación', body: 'Retoma solo la mezcla. No vuelve a dosificar lo ya cerrado.' },
          { title: 'Bomba sin calibrar al retomar', body: 'El plan se conserva, pero esa bomba no retoma hasta tener caudal calibrado.' },
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'El punto débil',
            body: 'Un chorro a medias deja líquido real sin contabilizar. El sistema no adivina cuánto salió antes del corte.',
          },
        ],
      },
      {
        id: 'learn',
        title: 'Después de un corte, no “aprende” ese ciclo',
        accent: 'ph',
        paragraphs: [
          'El Auto puede ajustar su memoria del tanque (cómo responde el EC o el pH a una dosis) después de un ciclo limpio. Si el ciclo se rompió por un corte, ese aprendizaje se salta en EC y en pH.',
        ],
        bullets: [
          'La lectura de antes del corte ya no es un “antes” fiable.',
          'La dosis retomada puede no ser exactamente el plan original.',
          'El siguiente ciclo completo, sin corte, vuelve a poder aprender con normalidad.',
        ],
      },
      {
        id: 'operator',
        title: 'Qué hacer tú',
        accent: 'danger',
        bullets: [
          'Tras un reinicio a mitad de Auto, mira si retoma dosis o recirculación.',
          'Si cortó a mitad de un chorro, espera un posible exceso pequeño y confirma EC/pH antes de otra corrección grande.',
          'Desarma Auto y confirma bombas apagadas antes de “forzar” un estado limpio.',
          'Calibra el caudal. Sin ml/s real, el sistema cuenta tiempo, no líquido.',
        ],
      },
    ],
    prev: { href: '/support/falhas', label: 'Cuando algo falla' },
    next: { href: '/support/limites', label: 'Qué vigilar siempre' },
    help,
  },

  limites: {
    slug: 'limites',
    title: 'Qué vigilar siempre',
    subtitle: 'Dónde se atasca la planta y qué no debes dar por cerrado solo en pantalla',
    breadcrumb: 'Qué vigilar',
    sections: [
      {
        id: 'chain',
        title: 'De la sonda al tanque',
        accent: 'brand',
        layers: [
          { title: '1. Sonda y cable', body: 'pH, temperatura, EC, nivel y caudal. Si aquí miente, todo lo de arriba miente con él.', accent: 'ph' },
          { title: '2. Controlador', body: 'Lee, decide Auto EC/pH y manda a las bombas. Es la verdad de la planta.', accent: 'ec' },
          { title: '3. Módulos de bombas', body: 'Encienden y apagan relés. Sin enlace, la orden no llega aunque la web la haya pedido.', accent: 'wait' },
          { title: '4. Red y nube', body: 'Sirven para ver y mandar a distancia. No sustituyen al controlador.', accent: 'brand' },
          { title: '5. Web y pantalla local', body: 'Muestran y configuran. Una pantalla correcta no arregla una sonda incorrecta.', accent: 'neutral' },
        ],
      },
      {
        id: 'bottlenecks',
        title: 'Dónde se suele atascar',
        accent: 'warn',
        table: {
          headers: ['Atasco', 'Cómo se nota', 'Qué ayuda'],
          rows: [
            { cells: ['Un solo controlador', 'Toda la planta depende de ese equipo', 'No repartir la misma decisión entre pantallas'] },
            { cells: ['Sonda de pH/temperatura inestable', 'pH en blanco o saltando', 'Cable, alimentación y sonda limpia'] },
            { cells: ['Módulo de bombas sin enlace', 'Pediste ON y la bomba no se mueve', 'Módulo en línea, misma cobertura'] },
            { cells: ['Nube atrasada', 'Dashboard quieto con planta midiendo', 'Mirar hora de la última lectura'] },
            { cells: ['Bomba de recirculación mal indicada', 'La web dice OK y el Auto sigue pausado', 'Volver a guardar cuál bomba mezcla'] },
          ],
        },
      },
      {
        id: 'weak',
        title: 'Lo que más rompe la confianza',
        accent: 'danger',
        paragraphs: [
          'La cadena falla primero donde un número falso parece útil, o donde una bomba queda encendida y nadie lo confirma en el tanque.',
        ],
        bullets: [
          'Sin pH válido no hay Auto pH honesto, y la temperatura del agua suele ir en el mismo enlace.',
          'Sin nivel real, el Auto se bloquea (correcto), pero no hay operación automática hasta recuperar las sondas.',
          '“Recirculación OK” no es lo mismo que “hay agua suficiente”.',
          'Una bomba girando no prueba que el nutriente llegó. Una dosis de prueba medida sí.',
          'El dashboard puede mostrar el último valor bueno después de que la sonda ya falló. La hora de la muestra forma parte de la medida.',
          'Si se corta la luz a mitad de un chorro, ese pedazo puede repetirse. Confirma EC/pH antes de otra corrección grande.',
        ],
      },
      {
        id: 'use',
        title: 'Cómo usar estas páginas',
        accent: 'neutral',
        paragraphs: [
          'Puesta en marcha → Cómo empezar. Dudas de Auto → Operar con seguridad. Algo raro → Cuando algo falla. Corte de luz a mitad → Si se corta la luz a mitad.',
        ],
      },
    ],
    prev: { href: '/support/dosagem', label: 'Si se corta la luz a mitad' },
    next: { href: '/support', label: 'Start Here' },
    help,
  },
};
