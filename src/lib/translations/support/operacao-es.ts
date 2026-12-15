import type { DocsPageContent } from '../docs/types';

const help = {
  title: '¿Necesitas más ayuda?',
  body: 'Para soporte comercial, instalación asistida o capacitación técnica, consulta nuestros planes.',
  emailLabel: 'Email',
  email: 'suporte@hydrowave.com',
  plansLabel: 'Ver planes y servicios',
  plansHref: '/planos',
};

export const operacaoEs: Record<'comecar' | 'seguranca' | 'falhas' | 'dosagem' | 'limites', DocsPageContent> = {
  comecar: {
    slug: 'comecar',
    title: 'Cómo empezar',
    subtitle: 'Orden de puesta en marcha: energía, sensores, red, tipagem y solo después Auto',
    breadcrumb: 'Cómo empezar',
    sections: [
      {
        id: 'order',
        title: 'El orden importa',
        accent: 'brand',
        paragraphs: [
          'HydroWave no se enciende “para ver qué pasa”. Primero se alimenta el controlador, después se confirma que los sensores leen, después la red y la nube, después la tipagem de bombas, y solo al final se activa Auto EC o Auto pH.',
          'Si Auto se activa con una lectura inválida, el tanque bajo o la recirculación apagada, el sistema debe pausar la dosificación. Esa pausa es correcta. No es una falla de la interfaz.',
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'No actives Auto en el primer arranque',
            body: 'Deja Auto EC y Auto pH apagados hasta que el dashboard muestre EC, pH y temperatura estables, y el nivel deje de estar en 0/4 sin agua.',
          },
        ],
      },
      {
        id: 'power',
        title: '1. Separar alimentación y carga',
        accent: 'warn',
        paragraphs: [
          'El Core y los Atlas se alimentan por su propia fuente. Las bombas, válvulas y dosificadoras van en el contacto del relé, dimensionado a la red local.',
          'En motores y bombas, el relé se elige por la corriente de arranque, no por la de régimen. El arranque es lo que el contacto tiene que sobrevivir en cada encendido, y puede ser varias veces la corriente de marcha.',
        ],
        bullets: [
          'Controlador seco, lejos de goteo y de concentrado.',
          'Carga inductiva: bomba, solenoide, motor. Relé con margen de arranque.',
          'No mezclar el cable de potencia con el bus de sensores.',
        ],
      },
      {
        id: 'sensors',
        title: '2. Sensores antes de la automatización',
        accent: 'ph',
        steps: [
          { title: 'pH y temperatura Modbus', body: 'El transmisor tiene que responder. En el monitor, una lectura válida muestra pH y temperatura con error 0x00. 0xE2 es timeout: el Core preguntó y nadie contestó. 0xE0 es respuesta inválida.' },
          { title: 'EC', body: 'La sonda analógica tiene que dar un valor estable. El firmware actual acepta EC aunque el pH Modbus esté caído. No uses esa lectura para decidir una dosis si el resto del tanque no está confirmado.' },
          { title: 'Niveles L1–L4', body: 'El expansor de niveles tiene que estar en el bus. Sin él, el sistema no tiene sondas reales y la dosificación queda bloqueada por nivel.' },
          { title: 'Caudal', body: 'El caudalímetro solo cuenta cuando hay dilución. Sin pulsos válidos, la dilución no debe darse por terminada.' },
        ],
      },
      {
        id: 'network',
        title: '3. Red, nube y pantalla',
        accent: 'wait',
        steps: [
          { title: 'Wi-Fi 2.4 GHz', body: 'El Core no usa 5 GHz. En la HMI: escanear, SSID, clave, perfil de la nube. El punto de acceso del Core queda de respaldo si no hay pantalla.' },
          { title: 'Nube', body: 'El dispositivo tiene que aparecer en línea. Telemetría vieja no es telemetría actual: mira la hora de la última lectura.' },
          { title: 'MQTT conectado', body: 'Si el enlace MQTT está caído, el dashboard puede quedarse atrás aunque el Core siga midiendo.' },
          { title: 'HMI', body: 'La pantalla local muestra lo que el Core ya tiene. Si solo llega EC, falta pH o temperatura en el enlace, no en el gráfico.' },
        ],
      },
      {
        id: 'typing',
        title: '4. Tipagem y calibración',
        accent: 'ec',
        steps: [
          { title: 'Tipar la circulación', body: 'Sin bomba de recirculación tipada, Auto EC y Auto pH no tienen mezcla. El badge de recirculación debe coincidir con lo que el Core guardó, no solo con lo que muestra la web.' },
          { title: 'Calibrar bombas', body: 'Cada bomba se mide: tiempo fijo, volumen recogido, ml/s. Una dosis calculada sobre un caudal inventado no es una dosis.' },
          { title: 'Calibrar pH y EC', body: 'pH en dos puntos. EC con solución patrón. Una sonda sucia o seca da un número, no una medida.' },
          { title: 'Probar a mano', body: 'Enciende recirculación, llenado y drenaje desde el mando manual y confirma que el relé correcto mueve la carga correcta.' },
        ],
      },
      {
        id: 'auto',
        title: '5. Activar Auto al final',
        accent: 'brand',
        paragraphs: [
          'Con sensores válidos, nivel real, recirculación tipada y bombas calibradas, arma el candado de dosificación y activa Auto EC o Auto pH. Sin ese candado, Auto no inicia un ciclo nuevo. El primer ciclo tiene que mostrar dosificación, espera de mezcla y nueva lectura.',
          'Si el badge dice dosificación bloqueada por nivel, no fuerces la dosis. Llena o revisa las sondas de nivel y deja que el interlock se libere solo.',
        ],
      },
    ],
    prev: { href: '/support', label: 'Start Here' },
    next: { href: '/support/seguranca', label: 'Seguridad de operación' },
    help,
  },

  seguranca: {
    slug: 'seguranca',
    title: 'Seguridad de operación',
    subtitle: 'Qué debe impedir el sistema, y qué tiene que vigilar el operador',
    breadcrumb: 'Seguridad',
    sections: [
      {
        id: 'principle',
        title: 'La dosis espera a que la planta esté lista',
        accent: 'danger',
        paragraphs: [
          'Una dosis correcta en el momento incorrecto sigue siendo un riesgo. HydroWave pausa Auto EC y Auto pH cuando el tanque no tiene nivel válido, cuando hay una dilución o un procedimiento de tanque en curso, o cuando la recirculación no está lista.',
          'Recirculación lista y nivel suficiente son dos condiciones distintas. La bomba puede estar encendida y la dosificación seguir bloqueada porque el tanque está vacío. “Recirculação OK” no autoriza dosificar.',
        ],
      },
      {
        id: 'gates',
        title: 'Qué bloquea una dosis automática',
        accent: 'warn',
        table: {
          headers: ['Condición', 'Qué hace el sistema', 'Qué debe hacer el operador'],
          rows: [
            { cells: ['Nivel bajo o sondas sin lectura real', 'Pausa Auto EC/pH', 'No forzar dosis. Revisar agua y expansor de niveles'] },
            { cells: ['Circulación no tipada', 'Pausa la dosificación', 'Tipar la bomba y confirmar que el Core la guardó'] },
            { cells: ['Bomba de circulación apagada', 'Pausa la dosificación', 'Encender recirculación o la regla que la mantiene'] },
            { cells: ['Dilución o procedimiento de tanque activo', 'Pausa Auto EC/pH', 'Esperar el fin del procedimiento'] },
            { cells: ['pH o EC inválidos o viejos', 'La telemetría omite el valor. Auto no inicia ciclo sin lectura válida de ese sensor', 'No decidir una dosis manual con un número viejo'] },
            { cells: ['Candado de dosificación desarmado', 'Auto no inicia un ciclo nuevo', 'Armar solo después de la puesta en marcha'] },
            { cells: ['Auto apagado', 'Mide, pero no dosifica solo', 'Activar solo después de la puesta en marcha'] },
          ],
        },
      },
      {
        id: 'manual',
        title: 'Mando manual',
        accent: 'brand',
        paragraphs: [
          'El mando manual sirve para probar y para intervenir. Si hay candado, una regla o el Auto está usando ese relé. Ese bloqueo evita que dos dueños muevan la misma bomba.',
          'Si necesitas intervenir, detén primero la automatización que está usando esa salida. Apagar una regla y dejar la bomba a medias no es un estado seguro.',
        ],
      },
      {
        id: 'operator',
        title: 'Lo que el operador no debe delegar',
        accent: 'warn',
        bullets: [
          'Confirmar que el líquido realmente salió. Un motor puede girar y la línea estar suelta, con aire o tapada.',
          'No dosificar a ciegas si el dashboard muestra una lectura vieja.',
          'No dejar una bomba dependiendo de que “el sistema se acuerde de apagarla” si estás trabajando en la hidráulica.',
          'Mantener las sondas en flujo. Una sonda en agua estancada lee el pasado, no el tanque.',
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'Límite actual de la garantía',
            body: 'El Core pausa dosis por nivel, mezcla y procedimientos. La telemetría omite pH, EC o temperatura inválidos o viejos, y Auto no inicia ciclo sin lectura válida de ese sensor. El build por defecto del firmware es de banco y relaja interlocks extra de sensor: una planta tiene que usar el build estricto. El corte duro independiente que apaga una salida si el ciclo de control se queda colgado todavía no es una garantía operativa publicada. En una intervención, corta la alimentación de la carga.',
          },
        ],
      },
    ],
    prev: { href: '/support/comecar', label: 'Cómo empezar' },
    next: { href: '/support/falhas', label: 'Cuando algo falla' },
    help,
  },

  falhas: {
    slug: 'falhas',
    title: 'Cuando algo falla',
    subtitle: 'Cómo leer el síntoma y qué no hacer mientras se diagnostica',
    breadcrumb: 'Cuando algo falla',
    sections: [
      {
        id: 'separate',
        title: 'Separar los tres fallos',
        accent: 'brand',
        paragraphs: [
          'Un fallo de sensor, un fallo de red y un fallo de actuación se ven parecidos en el dashboard: el número no se mueve. No son el mismo problema.',
        ],
        table: {
          headers: ['Síntoma', 'Primera pregunta', 'No hagas esto'],
          rows: [
            { cells: ['pH o temperatura en blanco', '¿El Modbus responde?', 'No actives Auto pH'] },
            { cells: ['EC presente, pH ausente', '¿La HMI recibe pH y temperatura?', 'No asumas que el tanque está bien porque el EC sí llega'] },
            { cells: ['Nivel 0/4 y dosificación bloqueada', '¿Hay agua y el expansor de niveles está en línea?', 'No simules nivel en una planta real para desbloquear la dosis'] },
            { cells: ['Dashboard quieto, Core midiendo', '¿MQTT y la hora de la última lectura?', 'No reinicies bombas para “despertar” el gráfico'] },
            { cells: ['Regla no mueve la bomba', '¿El Atlas está en línea y el relé tipado?', 'No renombres la salida sin revisar la regla'] },
          ],
        },
      },
      {
        id: 'sensors',
        title: 'Sensores',
        accent: 'ph',
        bullets: [
          'Modbus 0xE2: timeout. Revisar alimentación del transmisor, A/B, y que el cable de datos llegue al pin configurado.',
          'Modbus 0xE0: hubo respuesta, pero no sirve. Revisar dirección, baudios y cableado.',
          'pH fuera de rango o inestable: sonda seca, burbuja, o agua demasiado limpia. No calibres encima de una lectura que no se asienta.',
          'Niveles: si el expansor no aparece en el bus, no hay L1–L4 reales. El reintento cada pocos segundos es el síntoma, no la solución.',
        ],
      },
      {
        id: 'dose',
        title: 'La dosis no llega',
        accent: 'ec',
        paragraphs: [
          'El sistema puede dar por terminado un giro de bomba y el líquido no haber salido. Acople flojo, tubo con aire, corte irregular o línea tapada no siempre generan un error.',
        ],
        steps: [
          { title: 'Mira la salida', body: 'Confirma que el relé correcto cambió de estado.' },
          { title: 'Mira el líquido', body: 'Una dosis de prueba medida vale más que el historial.' },
          { title: 'Mira la mezcla', body: 'Si el EC no sube, puede haber entrado agua, o la recirculación puede estar parada.' },
          { title: 'Mira el intento siguiente', body: 'Si el pH no se mueve y el sistema vuelve a dosificar enseguida, falta tiempo de mezcla. Bajar el tamaño de dosis no arregla una lectura tomada demasiado pronto.' },
        ],
      },
      {
        id: 'cloud',
        title: 'Nube y pantalla',
        accent: 'wait',
        bullets: [
          'Wi-Fi conectado no significa nube al día. Confirma la hora de la última muestra.',
          'Si MQTT está caído, el mando remoto y los badges pueden atrasarse. El Core sigue siendo la verdad de la planta.',
          'Si la HMI solo recibe EC, el fallo está en la lectura de pH/temperatura o en lo que el Core considera válido, no en el dibujo de la pantalla.',
          'Después de un reinicio, confirma que Auto no arrancó a dosificar antes de una lectura nueva.',
        ],
      },
      {
        id: 'stop',
        title: 'Parar con seguridad',
        accent: 'danger',
        steps: [
          { title: 'Apaga Auto', body: 'Auto EC y Auto pH dejan de dosificar. El sistema sigue midiendo.' },
          { title: 'Cierra lo que está abierto', body: 'Llenado, drenaje y bombas de transferencia no deben quedar encendidos porque una regla se detuvo a mitad.' },
          { title: 'Confirma en el tanque', body: 'El dashboard es apoyo. El nivel y el flujo se ven en la planta.' },
        ],
      },
      {
        id: 'power-cut',
        title: 'Corte de energía a mitad de una dosis',
        accent: 'ec',
        paragraphs: [
          'Si la energía cae durante Auto EC o Auto pH, el Core guarda el plan abierto en NVS y, al reiniciar, retoma lo que faltaba. El detalle de pulsos, ledger y aprendizaje de K está en Pulsos y corte de energía.',
        ],
      },
    ],
    prev: { href: '/support/seguranca', label: 'Seguridad de operación' },
    next: { href: '/support/dosagem', label: 'Pulsos y corte de energía' },
    help,
  },

  dosagem: {
    slug: 'dosagem',
    title: 'Pulsos y corte de energía',
    subtitle: 'Cómo se cuantifica la dosis en ml, qué se guarda en NVS y qué pasa si cae la energía a mitad',
    breadcrumb: 'Pulsos y corte',
    sections: [
      {
        id: 'how',
        title: 'Cómo se cuantifica un pulso',
        accent: 'ec',
        paragraphs: [
          'Auto EC y Auto pH no miden el líquido con caudalímetro en la bomba dosificadora. Calculan el tiempo de cada pulso con el caudal calibrado (ml/s) y el tamaño de trozo (pulse_ml).',
          'Tiempo ON = chunk_ml ÷ ml/s. Si faltan 7 ml y pulse_ml es 2, el Core hace 2 + 2 + 2 + 1, con pulse_gap entre trozos. Al apagar el relé de cada trozo, suma ese chunk a deliveredMl.',
        ],
        table: {
          headers: ['Pieza', 'Qué es', 'Dónde vive'],
          rows: [
            { cells: ['ml/s', 'Caudal de la bomba tras calibración', 'Calibración / NVS de la bomba'] },
            { cells: ['pulse_ml', 'Tamaño máximo de cada trozo', 'Config Auto EC / Auto pH'] },
            { cells: ['pulse_gap', 'Pausa entre trozos del mismo nutriente o del mismo pH', 'Config Auto EC / Auto pH'] },
            { cells: ['plannedMl', 'Plan congelado al abrir la dosis', 'Ledger NVS'] },
            { cells: ['deliveredMl', 'Suma de trozos ya cerrados (relé OFF)', 'Ledger NVS'] },
          ],
        },
        callouts: [
          {
            variant: 'info',
            title: 'Dilución es otro camino',
            body: 'El caudalímetro por pulsos de la dilución sí cuenta volumen real de drenaje/llenado. La dosis Auto EC/pH sigue siendo tiempo × caudal calibrado.',
          },
        ],
      },
      {
        id: 'ledger',
        title: 'Qué se guarda mientras dosifica',
        accent: 'brand',
        paragraphs: [
          'Al abrir una dosis, el Core congela un plan en NVS. Ese plan se actualiza al cerrar cada pulso y al pasar a recirculación. Se borra cuando la secuencia termina limpia.',
        ],
        table: {
          headers: ['', 'EC', 'pH'],
          rows: [
            { cells: ['Clave NVS', 'ec_dose_open', 'ph_dose_open'] },
            { cells: ['Contenido', 'Relés, plannedMl y deliveredMl por nutriente, fase', 'Relé, path ácido/base, plannedMl, deliveredMl, fase'] },
            { cells: ['Fase 0', 'Dosificando / gap / espera entre nutrientes', 'Dosificando / gap'] },
            { cells: ['Fase 1', 'Recirculación post-secuencia', 'Recirculación post-dosis'] },
            { cells: ['Se borra', 'Al terminar recirc o secuencia sin recirc', 'Al terminar la recirculación pH'] },
          ],
        },
      },
      {
        id: 'power',
        title: 'Si cae la energía a mitad',
        accent: 'warn',
        paragraphs: [
          'Sin alimentación, las bombas se apagan. Al boot, el Core limpia el estado en RAM, apaga salidas y mira si hay un plan abierto en NVS. Si lo hay, calcula falta = planned − delivered y retoma solo eso.',
        ],
        steps: [
          { title: 'Entre pulsos o entre nutrientes', body: 'Retoma bien. Los trozos ya cerrados están en NVS.' },
          { title: 'En medio de un pulso ON', body: 'Ese trozo no se contabiliza: el ledger solo suma al OFF. Al reiniciar, ese chunk se vuelve a dosificar. Puede haber una sobre-dosis de hasta ~1 pulse_ml.' },
          { title: 'En recirculación', body: 'Retoma solo la recirculación. No vuelve a dosificar lo ya cerrado.' },
          { title: 'Sin caudal calibrado al retomar', body: 'El plan abierto se conserva, pero ese relé no se retoma hasta que haya ml/s válido.' },
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'El eslabón débil del ledger',
            body: 'Un pulso a medias deja líquido físico sin contabilizar. El sistema no “adivina” cuántos ml salieron antes del corte: solo conoce los trozos cerrados.',
          },
        ],
      },
      {
        id: 'learn',
        title: 'Aprendizaje de K tras un corte',
        accent: 'ph',
        paragraphs: [
          'Un ciclo roto no es un ciclo de aprendizaje. Al retomar, EC y pH saltan la actualización de K.',
        ],
        table: {
          headers: ['Bucle', 'Qué hace al retomar', 'Efecto'],
          rows: [
            { cells: ['EC', 'Pone ecGainLearnPending en falso', 'Al cerrar la secuencia no actualiza K'] },
            { cells: ['pH', 'Pone phDoseSkipLearn_ en verdadero', 'Tras la recirculación no aprende K ácido/base'] },
          ],
        },
        bullets: [
          'El EC o pH de antes del corte ya no es un “antes” fiable.',
          'La dosis retomada puede no ser el plan original completo (sobre todo si un pulso quedó a medias).',
          'El siguiente ciclo limpio, sin corte, vuelve a poder aprender K con normalidad.',
        ],
      },
      {
        id: 'operator',
        title: 'Qué debe hacer el operador',
        accent: 'danger',
        bullets: [
          'Después de un reinicio a mitad de Auto, mira el serial o el estado de operación: debe aparecer retoma de dosis o de recirculación.',
          'Si el corte fue en medio de un pulso, espera un posible exceso de hasta un pulse_ml y confirma EC/pH antes de armar otra corrección grande.',
          'No borres a mano el plan NVS para “forzar idle” mientras una bomba podía seguir el resume: primero desarma Auto y confirma salidas OFF.',
          'Calibra el caudal. Sin ml/s real, el ledger cuenta tiempo, no líquido.',
        ],
      },
    ],
    prev: { href: '/support/falhas', label: 'Cuando algo falla' },
    next: { href: '/support/limites', label: 'Cuellos y cadena débil' },
    help,
  },

  limites: {
    slug: 'limites',
    title: 'Cuellos y cadena débil',
    subtitle: 'Dónde se atrasa el sistema, y qué eslabón rompe el resto',
    breadcrumb: 'Límites',
    sections: [
      {
        id: 'chain',
        title: 'La cadena, de la sonda a la planta',
        accent: 'brand',
        layers: [
          { title: '1. Sonda y cable', body: 'pH/temperatura por Modbus, EC analógica, niveles por expansor, caudal por pulsos. Si este eslabón miente, todo lo de arriba miente con él.', accent: 'ph' },
          { title: '2. Core', body: 'Lee, decide Auto EC/pH, corre reglas y habla con los Atlas. Es la única verdad de la planta.', accent: 'ec' },
          { title: '3. Atlas', body: 'Mueve relés por radio local. Sin enlace, la orden no llega aunque el dashboard la haya pedido.', accent: 'wait' },
          { title: '4. Red y nube', body: 'Wi-Fi, MQTT, puente y base de datos. Sirven para ver y mandar. No sustituyen al Core.', accent: 'brand' },
          { title: '5. Web y HMI', body: 'Muestran y configuran. Una pantalla correcta no corrige una sonda incorrecta.', accent: 'neutral' },
        ],
      },
      {
        id: 'bottlenecks',
        title: 'Cuellos de botella',
        accent: 'warn',
        table: {
          headers: ['Cuello', 'Cómo se nota', 'Qué lo alivia'],
          rows: [
            { cells: ['Un solo Core por instalación', 'Toda la planta depende de ese equipo', 'No repartir la misma decisión entre pantallas'] },
            { cells: ['Bus Modbus compartido', 'Timeout o respuesta inválida tumba pH y temperatura', 'Cable corto, A/B correctos, alimentación estable'] },
            { cells: ['Radio hacia los Atlas', 'Relé pedido y no ejecutado', 'Atlas en línea, misma cobertura, sin reinicios a ciegas'] },
            { cells: ['MQTT y un solo puente', 'Dashboard atrasado o comandos que no vuelven', 'Confirmar broker, puente y hora de la muestra'] },
            { cells: ['Memoria del Core', 'Reinicios o enlaces que se caen bajo carga', 'No tratar un reinicio como un fallo de la sonda'] },
            { cells: ['Tipagem desfasada', 'La web dice recirculación lista y el Core no la tiene', 'Volver a guardar la tipagem y mirar el estado del Core'] },
          ],
        },
      },
      {
        id: 'weak',
        title: 'El eslabón más débil hoy',
        accent: 'danger',
        paragraphs: [
          'La cadena se rompe primero donde una lectura falsa todavía puede parecer un número útil, o donde una salida queda encendida porque nadie publicó el estado final.',
        ],
        bullets: [
          'pH Modbus inestable: sin pH válido no hay Auto pH honesto, y la temperatura del agua también depende de ese enlace.',
          'Niveles fuera de línea: el interlock bloquea la dosis, que es lo correcto, pero la planta no puede operar en automático hasta recuperar las sondas.',
          'Recirculación y nivel son gates distintos. Mezclarlos en una sola frase hace que el operador crea que “todo OK” autoriza dosificar.',
          'Una bomba que gira no demuestra que el nutriente llegó. Sin dosis de prueba, el historial puede registrar un éxito que el tanque no recibió.',
          'El dashboard puede mostrar el último valor bueno después de que la sonda ya falló. La hora de la muestra forma parte de la medida.',
          'Un pulso a medias por corte de energía no queda en el ledger: al retomar, ese chunk se puede repetir (hasta ~1 pulse_ml). Detalle en Pulsos y corte de energía.',
          'El build por defecto del firmware relaja interlocks extra de sensor. Mientras ese build siga en la planta, la cadena depende de que el operador no dosifique con una lectura que el sistema todavía acepta en banco.',
          'El apagado de emergencia de una salida colgada todavía depende de una intervención humana. No es un detalle de interfaz: es el eslabón que hay que cerrar antes de tratar la dosificación autónoma como confianza plena.',
        ],
      },
      {
        id: 'use',
        title: 'Cómo usar esta página',
        accent: 'neutral',
        paragraphs: [
          'Si estás poniendo en marcha, vuelve a Cómo empezar. Si una dosis no debe ocurrir, usa Seguridad de operación. Si ya falló, usa Cuando algo falla. Si el corte fue a mitad de Auto EC/pH, usa Pulsos y corte de energía.',
        ],
      },
    ],
    prev: { href: '/support/dosagem', label: 'Pulsos y corte de energía' },
    next: { href: '/support/arquitetura', label: 'Arquitectura' },
    help,
  },
};
