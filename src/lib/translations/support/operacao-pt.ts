import type { DocsPageContent } from '../docs/types';

const help = {
  title: 'Precisa de mais ajuda?',
  body: 'Para suporte comercial, instalação assistida ou capacitação, consulte nossos planos.',
  emailLabel: 'Email',
  email: 'suporte@hydrowave.com',
  plansLabel: 'Ver planos e serviços',
  plansHref: '/planos',
};

export const operacaoPt: Record<'comecar' | 'seguranca' | 'falhas' | 'dosagem' | 'limites', DocsPageContent> = {
  comecar: {
    slug: 'comecar',
    title: 'Como começar',
    subtitle: 'Ordem de partida do tanque: sensores, rede, bombas e Auto no fim',
    breadcrumb: 'Como começar',
    sections: [
      {
        id: 'order',
        title: 'A ordem importa',
        accent: 'brand',
        paragraphs: [
          'Não ligue Auto EC ou Auto pH “para ver o que acontece”. Primeiro o controlador com energia, depois confirme que pH, EC, temperatura e nível leem bem, depois a rede e a tela, depois indique qual bomba é qual, calibre, e só no fim ative o Auto.',
          'Se o Auto estiver ligado com tanque baixo, sem recirculação ou com leitura duvidosa, o sistema deve pausar a dose. Essa pausa está certa: não é erro da tela.',
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'Não ative o Auto na primeira partida',
            body: 'Deixe Auto EC e Auto pH desligados até ver EC, pH e temperatura estáveis, e até o nível deixar de mostrar 0/4 sem água no tanque.',
          },
        ],
      },
      {
        id: 'power',
        title: '1. Energia e bombas',
        accent: 'warn',
        paragraphs: [
          'O controlador e os módulos de relé têm a própria fonte. Bombas e válvulas ficam no contato do relé, dimensionado para a sua rede.',
          'Em bombas e motores, o relé é escolhido pela corrente de partida, não só pela de marcha. A partida é o mais exigente para o contato.',
        ],
        bullets: [
          'Controlador seco, longe de gotejamento e de concentrado.',
          'Não misturar cabos de potência com os de sensores.',
          'Se uma bomba não parte ou o relé esquenta, revise o dimensionamento antes de forçar o Auto.',
        ],
      },
      {
        id: 'sensors',
        title: '2. Sensores antes do Auto',
        accent: 'ph',
        steps: [
          { title: 'pH e temperatura', body: 'A sonda deve responder com valores estáveis. Se pH ou temperatura saírem em branco ou saltarem sem sentido, não ative Auto pH.' },
          { title: 'EC', body: 'A EC deve estabilizar no tanque. Não decida uma dose só porque há um número: veja se a leitura é recente e coerente com a água.' },
          { title: 'Nível do tanque', body: 'As sondas de nível devem estar funcionando. Sem nível real, a dosagem automática fica bloqueada (e deve ficar).' },
          { title: 'Diluição', body: 'Se usar diluição automática, o medidor de vazão só conta durante dreno/enchimento. Sem fluxo real, não dê a diluição como terminada.' },
        ],
      },
      {
        id: 'network',
        title: '3. Rede, nuvem e tela',
        accent: 'wait',
        steps: [
          { title: 'Wi-Fi 2,4 GHz', body: 'O controlador não usa 5 GHz. Na tela local: procure a rede, senha e perfil da nuvem.' },
          { title: 'Dispositivo online', body: 'O equipamento deve aparecer online. Uma leitura antiga não é uma leitura atual: veja a hora da última amostra.' },
          { title: 'Tela local', body: 'A HMI mostra o que o controlador já mediu. Se só aparecer EC e faltar pH ou temperatura, o problema está na sonda ou no enlace, não no desenho do gráfico.' },
        ],
      },
      {
        id: 'typing',
        title: '4. Nomear bombas e calibrar',
        accent: 'ec',
        steps: [
          { title: 'Indicar a recirculação', body: 'Diga ao sistema qual bomba mistura o tanque. Sem isso, Auto EC/pH não tem mistura confiável.' },
          { title: 'Calibrar bombas', body: 'Tempo fixo, volume recolhido, ml por segundo. Uma dose calculada com vazão inventada não é uma dose.' },
          { title: 'Calibrar pH e EC', body: 'pH em dois pontos. EC com solução padrão. Sonda suja ou seca dá um número, não uma medida.' },
          { title: 'Testar à mão', body: 'Ligue recirculação, enchimento e dreno no comando manual e confirme que move a bomba certa.' },
        ],
      },
      {
        id: 'auto',
        title: '5. Ativar o Auto no fim',
        accent: 'brand',
        paragraphs: [
          'Com sensores bons, nível real, recirculação indicada e bombas calibradas, arme o candado de dosagem e ative Auto EC ou Auto pH. Sem candado, o Auto não inicia um ciclo novo.',
          'O primeiro ciclo deve mostrar dose, espera de mistura e uma leitura nova. Se disser dosagem bloqueada pelo nível, não force: encha ou revise as sondas e deixe liberar sozinho.',
        ],
      },
    ],
    prev: { href: '/support/plataforma', label: 'Primeira configuração' },
    next: { href: '/support/funcoes', label: 'Funções e regras' },
    help,
  },

  seguranca: {
    slug: 'seguranca',
    title: 'Operar com segurança',
    subtitle: 'Quando o Auto não dosa, e o que você ainda precisa olhar na planta',
    breadcrumb: 'Operar com segurança',
    sections: [
      {
        id: 'principle',
        title: 'A dose espera o tanque estar pronto',
        accent: 'danger',
        paragraphs: [
          'Uma dose “certa” no momento errado continua sendo um risco. O HydroWave pausa Auto EC e Auto pH quando o nível não é válido, quando há diluição ou um procedimento de tanque em curso, ou quando a recirculação não está pronta.',
          'Recirculação pronta e nível suficiente são duas coisas distintas. A bomba pode estar ligada e a dosagem continuar bloqueada porque o tanque está vazio. “Recirculação OK” não autoriza dosar.',
        ],
      },
      {
        id: 'gates',
        title: 'Por que o Auto não dosa',
        accent: 'warn',
        table: {
          headers: ['Situação', 'O que o sistema faz', 'O que você faz'],
          rows: [
            { cells: ['Tanque baixo ou nível sem leitura real', 'Pausa Auto EC/pH', 'Não forçar. Revisar água e sondas de nível'] },
            { cells: ['Bomba de recirculação não indicada', 'Pausa a dosagem', 'Indicar qual bomba mistura e salvar'] },
            { cells: ['Recirculação desligada', 'Pausa a dosagem', 'Ligar a mistura ou a regra que a mantém'] },
            { cells: ['Diluição ou procedimento de tanque em curso', 'Pausa Auto EC/pH', 'Esperar terminar'] },
            { cells: ['pH ou EC duvidosos ou antigos', 'Não usa esse valor para um ciclo novo', 'Não dosar à mão com um número antigo'] },
            { cells: ['Candado de dosagem aberto', 'Não inicia ciclo novo', 'Armar só quando a planta estiver pronta'] },
            { cells: ['Auto desligado', 'Mede, mas não dosa sozinho', 'Ativar só depois da partida'] },
          ],
        },
      },
      {
        id: 'manual',
        title: 'Comando manual',
        accent: 'brand',
        paragraphs: [
          'O comando manual serve para testar e intervir. Se uma bomba estiver bloqueada, uma regra ou o Auto está usando ela. Assim não há dois donos movendo a mesma bomba.',
          'Se precisar intervir, pare primeiro a automação dessa saída. Desligar uma regra e deixar a bomba no meio não é um estado seguro.',
        ],
      },
      {
        id: 'operator',
        title: 'O que você não pode delegar à tela',
        accent: 'warn',
        bullets: [
          'Confirmar que o líquido saiu de verdade. O motor pode girar com tubo solto, ar ou entupido.',
          'Não dosar no escuro se a leitura parecer antiga.',
          'Não deixar uma bomba “porque o sistema vai lembrar de desligar” enquanto trabalha na hidráulica.',
          'Manter as sondas em fluxo. Em água parada elas leem o passado, não o tanque.',
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'Limite honesto',
            body: 'O sistema pausa a dose por nível, mistura e procedimentos. Se uma bomba ficar ligada por uma falha rara, corte a alimentação da carga. Confirme sempre na planta, não só no dashboard.',
          },
        ],
      },
    ],
    prev: { href: '/support/auto', label: 'Auto EC/pH na prática' },
    next: { href: '/support/falhas', label: 'Quando algo falha' },
    help,
  },

  falhas: {
    slug: 'falhas',
    title: 'Quando algo falha',
    subtitle: 'O que olhar primeiro, e o que não fazer enquanto diagnostica',
    breadcrumb: 'Quando algo falha',
    sections: [
      {
        id: 'separate',
        title: 'Três problemas distintos',
        accent: 'brand',
        paragraphs: [
          'Sensor, rede e bomba podem parecer iguais no dashboard: o número não se mexe. Não são o mesmo problema.',
        ],
        table: {
          headers: ['O que você vê', 'Primeira pergunta', 'Não faça isto'],
          rows: [
            { cells: ['pH ou temperatura em branco', 'A sonda responde?', 'Não ative Auto pH'] },
            { cells: ['EC sim, pH não', 'O pH chega na tela local?', 'Não assuma que o tanque está bem só pela EC'] },
            { cells: ['Nível 0/4 e dose bloqueada', 'Há água e as sondas de nível funcionam?', 'Não “simule” nível numa planta real para desbloquear'] },
            { cells: ['Dashboard parado, controlador medindo', 'A hora da última leitura é recente?', 'Não reinicie bombas para “acordar” o gráfico'] },
            { cells: ['A regra não move a bomba', 'O módulo de bombas está online e a bomba bem indicada?', 'Não renomeie saídas sem rever a regra'] },
          ],
        },
      },
      {
        id: 'sensors',
        title: 'Sensores',
        accent: 'ph',
        bullets: [
          'pH ou temperatura ausentes: revisar alimentação da sonda, cabo e se o transmissor está ligado.',
          'pH instável: sonda seca, bolha, ou água limpa demais. Não calibre em cima de uma leitura que não assenta.',
          'Nível sempre vazio ou sempre cheio: revisar montagem das sondas e se o tanque tem água de verdade.',
          'EC que não muda após uma dose: mistura parada, linha com ar, ou a dose não chegou ao tanque.',
        ],
      },
      {
        id: 'dose',
        title: 'A dose não chega ao tanque',
        accent: 'ec',
        paragraphs: [
          'O sistema pode marcar um giro de bomba como terminado e o líquido não ter saído. Acoplamento solto, ar, corte irregular ou tubo tapado nem sempre geram erro na tela.',
        ],
        steps: [
          { title: 'Olhe a bomba', body: 'Confirme que a saída certa ligou.' },
          { title: 'Olhe o líquido', body: 'Uma dose de teste medida vale mais do que o histórico.' },
          { title: 'Olhe a mistura', body: 'Se a EC não sobe, pode ter entrado água ou a recirculação pode estar parada.' },
          { title: 'Olhe a tentativa seguinte', body: 'Se o pH não se mexe e o sistema volta a dosar logo, falta tempo de mistura. Baixar o tamanho da dose não corrige uma leitura feita cedo demais.' },
        ],
      },
      {
        id: 'cloud',
        title: 'Tela e nuvem',
        accent: 'wait',
        bullets: [
          'Wi-Fi ligado não significa leitura em dia. Veja a hora da última amostra.',
          'Se a nuvem estiver atrasada, o controlador continua sendo a verdade da planta.',
          'Depois de um reinício, confirme que o Auto não começou a dosar antes de uma leitura nova.',
        ],
      },
      {
        id: 'stop',
        title: 'Parar com segurança',
        accent: 'danger',
        steps: [
          { title: 'Desligue o Auto', body: 'Auto EC e Auto pH deixam de dosar. O sistema continua medindo.' },
          { title: 'Feche o que está aberto', body: 'Enchimento, dreno e transferências não devem ficar ligados porque uma regra parou no meio.' },
          { title: 'Confirme no tanque', body: 'O dashboard é apoio. Nível e fluxo se veem na planta.' },
        ],
      },
      {
        id: 'power-cut',
        title: 'Faltou luz no meio de uma dose',
        accent: 'ec',
        paragraphs: [
          'Ao voltar, o sistema pode retomar o que faltava. O detalhe está em Se faltar luz no meio.',
        ],
      },
    ],
    prev: { href: '/support/seguranca', label: 'Operar com segurança' },
    next: { href: '/support/dosagem', label: 'Se faltar luz no meio' },
    help,
  },

  dosagem: {
    slug: 'dosagem',
    title: 'Se faltar luz no meio',
    subtitle: 'Como o Auto dosa em pedaços, e o que acontece se a energia cair',
    breadcrumb: 'Falta de luz',
    sections: [
      {
        id: 'how',
        title: 'A dose vai em pedaços',
        accent: 'ec',
        paragraphs: [
          'Auto EC e Auto pH não “pesam” o líquido na bomba. Calculam o tempo de cada jato com a vazão calibrada (ml por segundo) e o tamanho de pedaço que você configurou.',
          'Exemplo: faltam 7 ml e cada pedaço é de 2 ml → 2 + 2 + 2 + 1, com uma pausa curta entre eles. Só quando um pedaço termina (bomba OFF) o sistema dá como entregue.',
        ],
        callouts: [
          {
            variant: 'info',
            title: 'Diluição é diferente',
            body: 'Na diluição, o medidor de vazão conta volume real de dreno/enchimento. No Auto EC/pH, a dose continua sendo tempo × vazão calibrada. Por isso a calibração da bomba importa.',
          },
        ],
      },
      {
        id: 'ledger',
        title: 'O sistema lembra o que faltava',
        accent: 'brand',
        paragraphs: [
          'Ao começar uma dose, o controlador guarda o plano: quanto deveria colocar e quanto já terminou. Atualiza essa memória ao fechar cada pedaço e ao passar para recirculação. Quando a sequência termina bem, apaga o plano.',
        ],
        bullets: [
          'Serve para EC (vários nutrientes) e para pH (ácido ou base).',
          'Se faltar luz, ao voltar pode continuar do que faltava.',
          'Não inventa mililitros: só conhece os pedaços que já fechou.',
        ],
      },
      {
        id: 'power',
        title: 'O que acontece se a energia cair',
        accent: 'warn',
        paragraphs: [
          'Sem luz, as bombas desligam. Ao reiniciar, o controlador verifica se havia um plano aberto e retoma só o que faltava.',
        ],
        steps: [
          { title: 'Entre pedaços ou entre nutrientes', body: 'Retoma bem. O que já fechou estava guardado.' },
          { title: 'No meio de um jato', body: 'Esse pedaço não foi contabilizado. Ao voltar, pode se repetir. Pode haver excesso de até um pedaço (o tamanho que você configurou).' },
          { title: 'Durante a recirculação', body: 'Retoma só a mistura. Não volta a dosar o que já fechou.' },
          { title: 'Bomba sem calibrar ao retomar', body: 'O plano se conserva, mas aquela bomba não retoma até ter vazão calibrada.' },
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'O ponto fraco',
            body: 'Um jato pela metade deixa líquido real sem contabilizar. O sistema não adivinha quanto saiu antes do corte.',
          },
        ],
      },
      {
        id: 'learn',
        title: 'Depois de um corte, não “aprende” aquele ciclo',
        accent: 'ph',
        paragraphs: [
          'O Auto pode ajustar a memória do tanque (como o EC ou o pH responde a uma dose) depois de um ciclo limpo. Se o ciclo quebrou por um corte, esse aprendizado é pulado no EC e no pH.',
        ],
        bullets: [
          'A leitura de antes do corte já não é um “antes” confiável.',
          'A dose retomada pode não ser exatamente o plano original.',
          'O próximo ciclo completo, sem corte, volta a poder aprender normalmente.',
        ],
      },
      {
        id: 'operator',
        title: 'O que você faz',
        accent: 'danger',
        bullets: [
          'Depois de um reinício no meio do Auto, veja se retoma dose ou recirculação.',
          'Se cortou no meio de um jato, espere um possível excesso pequeno e confirme EC/pH antes de outra correção grande.',
          'Desarme o Auto e confirme bombas desligadas antes de “forçar” um estado limpo.',
          'Calibre a vazão. Sem ml/s real, o sistema conta tempo, não líquido.',
        ],
      },
    ],
    prev: { href: '/support/falhas', label: 'Quando algo falha' },
    next: { href: '/support/limites', label: 'O que vigiar sempre' },
    help,
  },

  limites: {
    slug: 'limites',
    title: 'O que vigiar sempre',
    subtitle: 'Onde a planta trava e o que você não deve dar como resolvido só na tela',
    breadcrumb: 'O que vigiar',
    sections: [
      {
        id: 'chain',
        title: 'Da sonda ao tanque',
        accent: 'brand',
        layers: [
          { title: '1. Sonda e cabo', body: 'pH, temperatura, EC, nível e vazão. Se aqui mentir, tudo acima mente junto.', accent: 'ph' },
          { title: '2. Controlador', body: 'Lê, decide Auto EC/pH e manda nas bombas. É a verdade da planta.', accent: 'ec' },
          { title: '3. Módulos de bombas', body: 'Liga e desliga relés. Sem enlace, a ordem não chega mesmo que a web tenha pedido.', accent: 'wait' },
          { title: '4. Rede e nuvem', body: 'Servem para ver e mandar à distância. Não substituem o controlador.', accent: 'brand' },
          { title: '5. Web e tela local', body: 'Mostram e configuram. Uma tela correta não conserta uma sonda errada.', accent: 'neutral' },
        ],
      },
      {
        id: 'bottlenecks',
        title: 'Onde costuma travar',
        accent: 'warn',
        table: {
          headers: ['Travamento', 'Como se nota', 'O que ajuda'],
          rows: [
            { cells: ['Um só controlador', 'Toda a planta depende desse equipamento', 'Não repartir a mesma decisão entre telas'] },
            { cells: ['Sonda de pH/temperatura instável', 'pH em branco ou saltando', 'Cabo, alimentação e sonda limpa'] },
            { cells: ['Módulo de bombas sem enlace', 'Pediu ON e a bomba não se mexe', 'Módulo online, mesma cobertura'] },
            { cells: ['Nuvem atrasada', 'Dashboard parado com a planta medindo', 'Olhar a hora da última leitura'] },
            { cells: ['Bomba de recirculação mal indicada', 'A web diz OK e o Auto continua pausado', 'Voltar a salvar qual bomba mistura'] },
          ],
        },
      },
      {
        id: 'weak',
        title: 'O que mais quebra a confiança',
        accent: 'danger',
        paragraphs: [
          'A cadeia falha primeiro onde um número falso parece útil, ou onde uma bomba fica ligada e ninguém confirma no tanque.',
        ],
        bullets: [
          'Sem pH válido não há Auto pH honesto, e a temperatura da água costuma ir no mesmo enlace.',
          'Sem nível real, o Auto bloqueia (certo), mas não há operação automática até recuperar as sondas.',
          '“Recirculação OK” não é a mesma coisa que “há água suficiente”.',
          'Uma bomba girando não prova que o nutriente chegou. Uma dose de teste medida prova.',
          'O dashboard pode mostrar o último valor bom depois de a sonda já ter falhado. A hora da amostra faz parte da medida.',
          'Se faltar luz no meio de um jato, esse pedaço pode se repetir. Confirme EC/pH antes de outra correção grande.',
        ],
      },
      {
        id: 'use',
        title: 'Como usar estas páginas',
        accent: 'neutral',
        paragraphs: [
          'Partida → Como começar. Dúvidas do Auto → Operar com segurança. Algo estranho → Quando algo falha. Falta de luz no meio → Se faltar luz no meio.',
        ],
      },
    ],
    prev: { href: '/support/dosagem', label: 'Se faltar luz no meio' },
    next: { href: '/support', label: 'Start Here' },
    help,
  },
};
