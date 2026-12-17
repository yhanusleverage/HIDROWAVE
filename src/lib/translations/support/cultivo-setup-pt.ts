import type { DocsPageContent } from '../docs/types';

const help = {
  title: 'Precisa de mais ajuda?',
  body: 'Para suporte comercial, instalação assistida ou capacitação, consulte nossos planos.',
  emailLabel: 'Email',
  email: 'suporte@hydrowave.com',
  plansLabel: 'Ver planos e serviços',
  plansHref: '/planos',
};

export const cultivoSetupPt: Record<'plataforma' | 'funcoes' | 'auto', DocsPageContent> = {
  plataforma: {
    slug: 'plataforma',
    title: 'Primeira configuração',
    subtitle: 'Do wizard da tela HMI ao primeiro acesso na web',
    breadcrumb: 'Primeira configuração',
    sections: [
      {
        id: 'pieces',
        title: 'Que peças você tem',
        accent: 'brand',
        paragraphs: [
          'O HydroWave tem um controlador (o “cérebro” junto ao tanque), uma tela local (HMI), módulos de bombas, sondas na água e a web na nuvem para ver e configurar à distância.',
          'Na primeira vez, a tela guia você. Depois dá para ajustar quase tudo pela web ou em Ajustes na HMI.',
        ],
      },
      {
        id: 'wizard',
        title: 'Wizard na HMI (primeira vez)',
        accent: 'wait',
        paragraphs: [
          'Com energia, a tela inicia o assistente. Use Continuar ou Saltar quando o passo permitir.',
        ],
        steps: [
          { title: 'Boas-vindas e idioma', body: 'Escolha o idioma da tela.' },
          { title: 'Reservatório', body: 'Informe o volume do tanque. Esse dado alimenta Auto EC/pH e a mistura.' },
          { title: 'Fuso horário', body: 'Escolha cidade ou região. Serve para horários e agendamentos. Pode saltar e configurar depois.' },
          { title: 'Wi‑Fi (passo 4/5)', body: 'Rede 2,4 GHz, nome e senha. No wizard este passo ainda é rascunho: não envia tudo ao controlador até o passo seguinte.' },
          { title: 'Perfil do dispositivo (passo 5/5)', body: 'Email, nome e localização. Ao Continuar ou Saltar confirma rede + perfil juntos para o controlador.' },
          { title: 'Pronto → Monitoring', body: 'A tela passa à vista de cultivo. O assistente não volta nos reinícios normais.' },
        ],
        callouts: [
          {
            variant: 'info',
            title: 'Sem tela',
            body: 'Se não houver HMI, o controlador pode abrir um ponto de acesso temporário (rede de setup) para a primeira configuração. Com HMI, o wizard é o caminho preferido.',
          },
        ],
      },
      {
        id: 'after',
        title: 'Depois do wizard',
        accent: 'ec',
        bullets: [
          'Em Ajustes da HMI você muda Wi‑Fi, idioma, fuso e brilho.',
          'O menu Controle / Reservatório permite corrigir o volume do tanque.',
          'Reset de fábrica na HMI apaga a configuração local e pede reset de sistema ao controlador: o wizard recomeça.',
        ],
      },
      {
        id: 'web',
        title: 'Primeira vez na web',
        accent: 'ph',
        steps: [
          { title: 'Entre com a sua conta', body: 'Use o mesmo e-mail do perfil do dispositivo quando puder.' },
          { title: 'Selecione o Core', body: 'Na barra superior escolha o controlador. Sem isso, tipagem e Auto não sabem a qual planta falar.' },
          { title: 'Confirme que está online', body: 'Veja a hora da última leitura. Online com leitura antiga não é o mesmo que medindo agora.' },
          { title: 'Siga Como começar', body: 'Sensores, nomear bombas, calibrar e só então o Auto.' },
        ],
      },
      {
        id: 'hmi-web',
        title: 'HMI e web: mesmos conceitos',
        accent: 'neutral',
        paragraphs: [
          'A HMI é a janela junto ao tanque. A web é a mesma planta no navegador. Setpoints, Auto, tipagem e regras devem coincidir com o que o controlador guardou, não só com o que uma tela “acha” que enviou.',
        ],
        table: {
          headers: ['Na HMI', 'Na web', 'Para quê'],
          rows: [
            { cells: ['Monitoring', 'Dashboard', 'Ver pH, EC, nível e estado'] },
            { cells: ['Controle Auto', 'Automação → EC / pH', 'Setpoint, Auto, pulsos, consumo 24 h'] },
            { cells: ['Regras / hub de regras', 'Automação → Procedimentos / Motor', 'Tipagem e regras'] },
            { cells: ['Ajuste Wi‑Fi', 'Dispositivos / online', 'Rede e presença'] },
          ],
        },
      },
    ],
    prev: { href: '/support', label: 'Start Here' },
    next: { href: '/support/comecar', label: 'Como começar' },
    help,
  },

  funcoes: {
    slug: 'funcoes',
    title: 'Funções e regras',
    subtitle: 'Como indicar bombas, tipagem e regras simples — na web e na HMI',
    breadcrumb: 'Funções e regras',
    sections: [
      {
        id: 'idea',
        title: 'A ideia em uma frase',
        accent: 'brand',
        paragraphs: [
          'Primeiro você diz ao sistema qual bomba faz o quê (tipagem). Isso cria uma função fixa. Depois ativa essa função no Motor de regras quando quiser que trabalhe sozinha.',
          'Sem tipagem, o Auto não sabe qual bomba mistura. Sem ativar a regra, a tipagem só “nomeia” — não liga sozinha.',
        ],
      },
      {
        id: 'roles',
        title: 'Funções fixas do tanque',
        accent: 'ec',
        table: {
          headers: ['Função', 'O que faz', 'Quando usar'],
          rows: [
            { cells: ['Recirculação contínua', 'Mantém a bomba de mistura', 'Cultivo diário; Auto EC/pH precisa de mistura'] },
            { cells: ['Enchimento até alto', 'Abre enchimento até nível alto', 'Após dreno ou para recuperar nível'] },
            { cells: ['Dreno até vazio', 'Esvazia o tanque', 'Troca de solução ou limpeza'] },
            { cells: ['Recarga até alto', 'Enche de novo após um dreno', 'Ciclo de renovação da água'] },
          ],
        },
        callouts: [
          {
            variant: 'warning',
            title: 'Duas “recirculações” diferentes',
            body: 'A bomba de recirculação contínua é a tipagem. O “tempo de recirculação” do Auto EC/pH é só a espera de mistura depois de uma dose. Não são a mesma coisa.',
          },
        ],
      },
      {
        id: 'how-type',
        title: 'Como tipar (web ou HMI)',
        accent: 'wait',
        steps: [
          { title: 'Identifique o módulo de bombas', body: 'Dê um nome amigável ao Atlas/caixa de relés.' },
          { title: 'Escolha a função', body: 'Por exemplo Recirculação contínua.' },
          { title: 'Escolha o relé', body: 'A bomba física certa.' },
          { title: 'Salvar tipagem', body: 'O controlador guarda qual bomba é qual e prepara a regra (em geral inativa).' },
          { title: 'Ativar no Motor', body: 'Só então a recirculação contínua (ou outra função) corre sozinha.' },
        ],
      },
      {
        id: 'rules',
        title: 'Como as regras funcionam (simples)',
        accent: 'ph',
        paragraphs: [
          'Uma regra é: “quando isto acontecer, faça aquilo”. Pode ser uma função tipada, uma regra simples (condição + ação) ou um procedimento com vários passos (encher, esperar, drenar…).',
        ],
        bullets: [
          'Tipagem = nome fixo de uma bomba para um trabalho hidráulico.',
          'Regra ativa = o Motor pode executá-la.',
          'Procedimento = sequência ordenada (passos), útil para troca de solução.',
          'Agendamento = dispara numa hora; não substitui tipar a recirculação contínua.',
        ],
      },
      {
        id: 'web-hmi',
        title: 'Onde você vê',
        accent: 'neutral',
        table: {
          headers: ['Ação', 'Web', 'HMI'],
          rows: [
            { cells: ['Tipar FILL / dreno / recirculação', 'Automação → Procedimentos / tipagem', 'Hub de regras / tipagem'] },
            { cells: ['Ativar ou pausar regra', 'Motor de regras', 'Lista de regras'] },
            { cells: ['Testar bomba à mão', 'Comando manual / dispositivos', 'Controle manual'] },
          ],
        },
        paragraphs: [
          'Se a web diz “tipada” e o Auto continua pausado por recirculação, volte a salvar a tipagem e olhe o estado do controlador (badge de recirculação), não só a tela de tipagem.',
        ],
      },
    ],
    prev: { href: '/support/comecar', label: 'Como começar' },
    next: { href: '/support/auto', label: 'Auto EC/pH na prática' },
    help,
  },

  auto: {
    slug: 'auto',
    title: 'Auto EC/pH na prática',
    subtitle: 'Malha fechada, sondas, recirculação após a dose e consumo 24 h — em linguagem de tanque',
    breadcrumb: 'Auto EC/pH',
    sections: [
      {
        id: 'loop',
        title: 'Malha fechada, sem fórmulas',
        accent: 'brand',
        paragraphs: [
          'O Auto olha a leitura (pH ou EC), compara com o valor que você quer e, se precisar, dosa um pouco, espera o tanque misturar e olha de novo. Isso é a malha fechada: medir → decidir → agir → misturar → medir outra vez.',
        ],
        steps: [
          { title: 'Objetivo', body: 'Setpoint de EC ou de pH, com uma tolerância (banda morta). Dentro da banda, não dosa.' },
          { title: 'Dose em pedaços', body: 'Não joga tudo de uma vez: jatos pequenos conforme o tamanho do pulso e a vazão calibrada.' },
          { title: 'Mistura', body: 'Depois de dosar, espera o tempo de recirculação (mistura) antes de confiar na leitura nova.' },
          { title: 'Candado', body: 'Sem candado de dosagem armado, não inicia um ciclo novo.' },
        ],
      },
      {
        id: 'probes',
        title: 'Sondas: a base do Auto',
        accent: 'ph',
        bullets: [
          'pH e temperatura devem responder de forma estável. Sem pH válido, não use Auto pH.',
          'EC deve ser recente e coerente com a água do tanque.',
          'Nível real: sem água suficiente, o Auto pausa (certo).',
          'Calibre as sondas. Número sem calibrar não é medida.',
          'Sondas em fluxo: água parada lê o passado.',
        ],
      },
      {
        id: 'recirc',
        title: 'Recirculação: dois papéis',
        accent: 'ec',
        table: {
          headers: ['Tipo', 'O que é', 'Onde configura'],
          rows: [
            { cells: ['Bomba de recirculação contínua', 'Mistura o tanque o tempo todo (ou por regra)', 'Tipagem → ativar regra'] },
            { cells: ['Tempo de recirculação do Auto', 'Espera depois de uma dose para homogenizar', 'Auto EC / Auto pH (web ou HMI)'] },
          ],
        },
        paragraphs: [
          'Para o Auto dosar com confiança você precisa dos dois: bomba tipada e ligada quando for o caso, e tempo de mistura suficiente após cada dose.',
        ],
      },
      {
        id: 'consumo',
        title: 'Consumo 24 h (simples)',
        accent: 'wait',
        paragraphs: [
          'As plantas consomem nutrientes e o pH se move ao longo do dia. “Consumo 24 h” é uma camada que olha essa deriva numa janela de tempo, não só a foto do instante.',
        ],
        bullets: [
          'Com consumo 24 h ativo, o Auto pode forçar uma correção quando o consumo do dia pede, além do setpoint instantâneo.',
          'Use quando o cultivo “come” de forma contínua e você não quer esperar o EC ou o pH saírem muito da banda.',
          'Não substitui calibração, tipagem nem nível. Se as sondas mentem, o consumo 24 h também mente.',
          'Na web costuma ficar junto de Agressividade em Auto EC / Auto pH; na HMI, em Controle Auto.',
        ],
      },
      {
        id: 'aggressiveness',
        title: 'Agressividade',
        accent: 'warn',
        paragraphs: [
          'A agressividade limita o quão grande pode ser o passo de correção. Mais baixa = mais suave e lenta. Mais alta = corrige mais forte. Comece baixo num tanque novo e só suba se o ciclo estiver estável.',
        ],
      },
      {
        id: 'where',
        title: 'Onde configurar (web e HMI)',
        accent: 'neutral',
        table: {
          headers: ['O quê', 'Web', 'HMI'],
          rows: [
            { cells: ['Setpoint e tolerância', 'Automação → EC / pH', 'Controle Auto'] },
            { cells: ['Auto ON/OFF e candado', 'Mesmos painéis', 'Controle Auto'] },
            { cells: ['Pulsos e tempo de mistura', 'Parâmetros de ciclo', 'Controle Auto'] },
            { cells: ['Consumo 24 h e agressividade', 'Agressividade e Consumo 24 h', 'Controle Auto'] },
            { cells: ['Plano de nutrientes (EC)', 'Tabela de nutrientes + calibração', 'Calibração / bombas'] },
          ],
        },
        callouts: [
          {
            variant: 'tip',
            title: 'Ordem prática',
            body: 'Sondas OK → tipagem de recirculação ativada → calibrar bombas → setpoint → candado → Auto. Consumo 24 h só quando o ciclo básico já estiver estável.',
          },
        ],
      },
    ],
    prev: { href: '/support/funcoes', label: 'Funções e regras' },
    next: { href: '/support/seguranca', label: 'Operar com segurança' },
    help,
  },
};
