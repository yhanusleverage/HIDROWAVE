import type { DocsPageContent } from '../docs/types';

const help = {
  title: 'Precisa de mais ajuda?',
  body: 'Para suporte comercial, instalação assistida ou treinamento técnico, consulte nossos planos.',
  emailLabel: 'Email',
  email: 'suporte@hydrowave.com',
  plansLabel: 'Ver planos e serviços',
  plansHref: '/planos',
};

export const operacaoPt: Record<'comecar' | 'seguranca' | 'falhas' | 'dosagem' | 'limites', DocsPageContent> = {
  comecar: {
    slug: 'comecar',
    title: 'Como começar',
    subtitle: 'Ordem de partida: energia, sensores, rede, tipagem e só depois o Auto',
    breadcrumb: 'Como começar',
    sections: [
      {
        id: 'order',
        title: 'A ordem importa',
        accent: 'brand',
        paragraphs: [
          'O HydroWave não é ligado só para ver o que acontece. Primeiro alimenta-se o controlador, depois confirma-se que os sensores leem, depois a rede e a nuvem, depois a tipagem das bombas, e só no fim se ativa Auto EC ou Auto pH.',
          'Se o Auto for ligado com leitura inválida, tanque baixo ou recirculação desligada, o sistema deve pausar a dosagem. Essa pausa está certa. Não é falha da interface.',
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'Não ative o Auto na primeira partida',
            body: 'Deixe Auto EC e Auto pH desligados até o dashboard mostrar EC, pH e temperatura estáveis, e o nível deixar de estar em 0/4 sem água.',
          },
        ],
      },
      {
        id: 'power',
        title: '1. Separar alimentação e carga',
        accent: 'warn',
        paragraphs: [
          'O Core e os Atlas são alimentados pela própria fonte. Bombas, válvulas e dosadoras ficam no contato do relé, dimensionado para a rede local.',
          'Em motores e bombas, o relé é escolhido pela corrente de partida, não pela de regime. A partida é o que o contato precisa aguentar em cada ligação, e pode ser várias vezes a corrente de marcha.',
        ],
        bullets: [
          'Controlador seco, longe de gotejamento e de concentrado.',
          'Carga indutiva: bomba, solenoide, motor. Relé com margem de partida.',
          'Não misturar o cabo de potência com o barramento dos sensores.',
        ],
      },
      {
        id: 'sensors',
        title: '2. Sensores antes da automação',
        accent: 'ph',
        steps: [
          { title: 'pH e temperatura Modbus', body: 'O transmissor precisa responder. No monitor, uma leitura válida mostra pH e temperatura com erro 0x00. 0xE2 é timeout: o Core perguntou e ninguém respondeu. 0xE0 é resposta inválida.' },
          { title: 'EC', body: 'A sonda analógica precisa dar um valor estável. O firmware atual aceita EC mesmo com o pH Modbus caído. Não use essa leitura para decidir uma dose se o resto do tanque não estiver confirmado.' },
          { title: 'Níveis L1–L4', body: 'O expansor de níveis precisa estar no barramento. Sem ele não há sondas reais e a dosagem fica bloqueada pelo nível.' },
          { title: 'Vazão', body: 'O medidor de vazão só conta durante a diluição. Sem pulsos válidos, a diluição não deve ser dada como terminada.' },
        ],
      },
      {
        id: 'network',
        title: '3. Rede, nuvem e tela',
        accent: 'wait',
        steps: [
          { title: 'Wi-Fi 2,4 GHz', body: 'O Core não usa 5 GHz. Na HMI: procurar, SSID, senha, perfil da nuvem. O ponto de acesso do Core fica de reserva se não houver tela.' },
          { title: 'Nuvem', body: 'O dispositivo precisa aparecer online. Telemetria antiga não é telemetria atual: veja a hora da última leitura.' },
          { title: 'MQTT ligado', body: 'Se o enlace MQTT estiver caído, o dashboard pode atrasar mesmo que o Core continue medindo.' },
          { title: 'HMI', body: 'A tela local mostra o que o Core já tem. Se só chegar EC, falta pH ou temperatura no enlace, não no gráfico.' },
        ],
      },
      {
        id: 'typing',
        title: '4. Tipagem e calibração',
        accent: 'ec',
        steps: [
          { title: 'Tipar a circulação', body: 'Sem bomba de recirculação tipada, Auto EC e Auto pH não têm mistura. O badge de recirculação deve coincidir com o que o Core gravou, não só com o que a web mostra.' },
          { title: 'Calibrar bombas', body: 'Cada bomba é medida: tempo fixo, volume recolhido, ml/s. Uma dose calculada sobre uma vazão inventada não é uma dose.' },
          { title: 'Calibrar pH e EC', body: 'pH em dois pontos. EC com solução padrão. Uma sonda suja ou seca dá um número, não uma medida.' },
          { title: 'Testar à mão', body: 'Ligue recirculação, enchimento e dreno no comando manual e confirme que o relé certo move a carga certa.' },
        ],
      },
      {
        id: 'auto',
        title: '5. Ativar o Auto no fim',
        accent: 'brand',
        paragraphs: [
          'Com sensores válidos, nível real, recirculação tipada e bombas calibradas, arme o candado de dosagem e ative Auto EC ou Auto pH. Sem esse candado, o Auto não inicia um ciclo novo. O primeiro ciclo precisa mostrar dosagem, espera de mistura e nova leitura.',
          'Se o badge disser dosagem bloqueada pelo nível, não force a dose. Encha ou reveja as sondas de nível e deixe o interlock se liberar sozinho.',
        ],
      },
    ],
    prev: { href: '/support', label: 'Start Here' },
    next: { href: '/support/seguranca', label: 'Segurança de operação' },
    help,
  },

  seguranca: {
    slug: 'seguranca',
    title: 'Segurança de operação',
    subtitle: 'O que o sistema deve impedir, e o que o operador ainda precisa vigiar',
    breadcrumb: 'Segurança',
    sections: [
      {
        id: 'principle',
        title: 'A dose espera a planta estar pronta',
        accent: 'danger',
        paragraphs: [
          'Uma dose correta no momento errado continua sendo um risco. O HydroWave pausa Auto EC e Auto pH quando o tanque não tem nível válido, quando há diluição ou procedimento de tanque em curso, ou quando a recirculação não está pronta.',
          'Recirculação pronta e nível suficiente são duas condições distintas. A bomba pode estar ligada e a dosagem continuar bloqueada porque o tanque está vazio. “Recirculação OK” não autoriza dosar.',
        ],
      },
      {
        id: 'gates',
        title: 'O que bloqueia uma dose automática',
        accent: 'warn',
        table: {
          headers: ['Condição', 'O que o sistema faz', 'O que o operador deve fazer'],
          rows: [
            { cells: ['Nível baixo ou sondas sem leitura real', 'Pausa Auto EC/pH', 'Não forçar a dose. Rever água e o expansor de níveis'] },
            { cells: ['Circulação não tipada', 'Pausa a dosagem', 'Tipar a bomba e confirmar que o Core gravou'] },
            { cells: ['Bomba de circulação desligada', 'Pausa a dosagem', 'Ligar a recirculação ou a regra que a mantém'] },
            { cells: ['Diluição ou procedimento de tanque ativo', 'Pausa Auto EC/pH', 'Esperar o fim do procedimento'] },
            { cells: ['pH ou EC inválidos ou antigos', 'A telemetria omite o valor. O Auto não inicia ciclo sem leitura válida desse sensor', 'Não decidir uma dose manual com um número antigo'] },
            { cells: ['Candado de dosagem desarmado', 'O Auto não inicia um ciclo novo', 'Armar só depois da partida'] },
            { cells: ['Auto desligado', 'Mede, mas não dosa sozinho', 'Ativar só depois da partida'] },
          ],
        },
      },
      {
        id: 'manual',
        title: 'Comando manual',
        accent: 'brand',
        paragraphs: [
          'O comando manual serve para testar e para intervir. Se houver candado, uma regra ou o Auto está usando aquele relé. Esse bloqueio impede que dois donos movam a mesma bomba.',
          'Se precisar intervir, pare primeiro a automação que está usando essa saída. Desligar uma regra e deixar a bomba no meio não é um estado seguro.',
        ],
      },
      {
        id: 'operator',
        title: 'O que o operador não deve delegar',
        accent: 'warn',
        bullets: [
          'Confirmar que o líquido realmente saiu. Um motor pode girar com a linha solta, com ar ou entupida.',
          'Não dosar sem olhar se o dashboard mostrar uma leitura antiga.',
          'Não deixar uma bomba dependente de o sistema se lembrar de desligá-la enquanto se trabalha na hidráulica.',
          'Manter as sondas em fluxo. Uma sonda em água parada lê o passado, não o tanque.',
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'Limite atual da garantia',
            body: 'O Core pausa a dose por nível, mistura e procedimentos. A telemetria omite pH, EC ou temperatura inválidos ou antigos, e o Auto não inicia ciclo sem leitura válida desse sensor. O build padrão do firmware é de bancada e relaxa interlocks extras de sensor: uma planta precisa usar o build estrito. O corte duro independente que desliga uma saída se o ciclo de controle ficar preso ainda não é uma garantia operativa publicada. Numa intervenção, corte a alimentação da carga.',
          },
        ],
      },
    ],
    prev: { href: '/support/comecar', label: 'Como começar' },
    next: { href: '/support/falhas', label: 'Quando algo falha' },
    help,
  },

  falhas: {
    slug: 'falhas',
    title: 'Quando algo falha',
    subtitle: 'Como ler o sintoma e o que não fazer enquanto se diagnostica',
    breadcrumb: 'Quando algo falha',
    sections: [
      {
        id: 'separate',
        title: 'Separar as três falhas',
        accent: 'brand',
        paragraphs: [
          'Uma falha de sensor, uma falha de rede e uma falha de atuação parecem iguais no dashboard: o número não se mexe. Não são o mesmo problema.',
        ],
        table: {
          headers: ['Sintoma', 'Primeira pergunta', 'Não faça isto'],
          rows: [
            { cells: ['pH ou temperatura em branco', 'O Modbus responde?', 'Não ative Auto pH'] },
            { cells: ['EC presente, pH ausente', 'A HMI recebe pH e temperatura?', 'Não assuma que o tanque está bem só porque o EC chega'] },
            { cells: ['Nível 0/4 e dosagem bloqueada', 'Há água e o expansor de níveis está online?', 'Não simule nível numa planta real para desbloquear a dose'] },
            { cells: ['Dashboard parado, Core medindo', 'MQTT e a hora da última leitura?', 'Não reinicie bombas para “acordar” o gráfico'] },
            { cells: ['Regra não move a bomba', 'O Atlas está online e o relé tipado?', 'Não renomeie a saída sem rever a regra'] },
          ],
        },
      },
      {
        id: 'sensors',
        title: 'Sensores',
        accent: 'ph',
        bullets: [
          'Modbus 0xE2: timeout. Rever alimentação do transmissor, A/B, e se o cabo de dados chega ao pino configurado.',
          'Modbus 0xE0: houve resposta, mas ela não serve. Rever endereço, baud e cabeamento.',
          'pH fora de faixa ou instável: sonda seca, bolha, ou água limpa demais. Não calibre em cima de uma leitura que não assenta.',
          'Níveis: se o expansor não aparece no barramento, não há L1–L4 reais. A nova tentativa a cada poucos segundos é o sintoma, não a solução.',
        ],
      },
      {
        id: 'dose',
        title: 'A dose não chega',
        accent: 'ec',
        paragraphs: [
          'O sistema pode dar um giro de bomba como terminado e o líquido não ter saído. Acoplamento solto, tubo com ar, corte irregular ou linha tapada nem sempre geram erro.',
        ],
        steps: [
          { title: 'Olhe a saída', body: 'Confirme que o relé certo mudou de estado.' },
          { title: 'Olhe o líquido', body: 'Uma dose de teste medida vale mais do que o histórico.' },
          { title: 'Olhe a mistura', body: 'Se o EC não sobe, pode ter entrado água, ou a recirculação pode estar parada.' },
          { title: 'Olhe a tentativa seguinte', body: 'Se o pH não se mexe e o sistema volta a dosar logo, falta tempo de mistura. Baixar o tamanho da dose não corrige uma leitura feita cedo demais.' },
        ],
      },
      {
        id: 'cloud',
        title: 'Nuvem e tela',
        accent: 'wait',
        bullets: [
          'Wi-Fi ligado não significa nuvem em dia. Confirme a hora da última amostra.',
          'Se o MQTT estiver caído, o comando remoto e os badges podem atrasar. O Core continua sendo a verdade da planta.',
          'Se a HMI só recebe EC, a falha está na leitura de pH/temperatura ou no que o Core considera válido, não no desenho da tela.',
          'Depois de um reinício, confirme que o Auto não começou a dosar antes de uma leitura nova.',
        ],
      },
      {
        id: 'stop',
        title: 'Parar com segurança',
        accent: 'danger',
        steps: [
          { title: 'Desligue o Auto', body: 'Auto EC e Auto pH deixam de dosar. O sistema continua medindo.' },
          { title: 'Feche o que está aberto', body: 'Enchimento, dreno e bombas de transferência não devem ficar ligados porque uma regra parou no meio.' },
          { title: 'Confirme no tanque', body: 'O dashboard é apoio. O nível e o fluxo se veem na planta.' },
        ],
      },
      {
        id: 'power-cut',
        title: 'Corte de energia no meio de uma dose',
        accent: 'ec',
        paragraphs: [
          'Se a energia cair durante Auto EC ou Auto pH, o Core guarda o plano aberto em NVS e, ao reiniciar, retoma o que faltava. O detalhe de pulsos, ledger e aprendizado de K está em Pulsos e corte de energia.',
        ],
      },
    ],
    prev: { href: '/support/seguranca', label: 'Segurança de operação' },
    next: { href: '/support/dosagem', label: 'Pulsos e corte de energia' },
    help,
  },

  dosagem: {
    slug: 'dosagem',
    title: 'Pulsos e corte de energia',
    subtitle: 'Como a dose é quantificada em ml, o que fica em NVS e o que acontece se a energia cair no meio',
    breadcrumb: 'Pulsos e corte',
    sections: [
      {
        id: 'how',
        title: 'Como um pulso é quantificado',
        accent: 'ec',
        paragraphs: [
          'Auto EC e Auto pH não medem o líquido com medidor de vazão na bomba dosadora. Calculam o tempo de cada pulso com a vazão calibrada (ml/s) e o tamanho do pedaço (pulse_ml).',
          'Tempo ON = chunk_ml ÷ ml/s. Se faltam 7 ml e pulse_ml é 2, o Core faz 2 + 2 + 2 + 1, com pulse_gap entre pedaços. Ao desligar o relé de cada pedaço, soma esse chunk em deliveredMl.',
        ],
        table: {
          headers: ['Peça', 'O que é', 'Onde vive'],
          rows: [
            { cells: ['ml/s', 'Vazão da bomba após calibração', 'Calibração / NVS da bomba'] },
            { cells: ['pulse_ml', 'Tamanho máximo de cada pedaço', 'Config Auto EC / Auto pH'] },
            { cells: ['pulse_gap', 'Pausa entre pedaços do mesmo nutriente ou do mesmo pH', 'Config Auto EC / Auto pH'] },
            { cells: ['plannedMl', 'Plano congelado ao abrir a dose', 'Ledger NVS'] },
            { cells: ['deliveredMl', 'Soma dos pedaços já fechados (relé OFF)', 'Ledger NVS'] },
          ],
        },
        callouts: [
          {
            variant: 'info',
            title: 'Diluição é outro caminho',
            body: 'O medidor de vazão por pulsos da diluição conta volume real de dreno/enchimento. A dose Auto EC/pH continua sendo tempo × vazão calibrada.',
          },
        ],
      },
      {
        id: 'ledger',
        title: 'O que fica guardado enquanto dosa',
        accent: 'brand',
        paragraphs: [
          'Ao abrir uma dose, o Core congela um plano em NVS. Esse plano atualiza ao fechar cada pulso e ao passar para recirculação. Apaga-se quando a sequência termina limpa.',
        ],
        table: {
          headers: ['', 'EC', 'pH'],
          rows: [
            { cells: ['Chave NVS', 'ec_dose_open', 'ph_dose_open'] },
            { cells: ['Conteúdo', 'Relés, plannedMl e deliveredMl por nutriente, fase', 'Relé, path ácido/base, plannedMl, deliveredMl, fase'] },
            { cells: ['Fase 0', 'Dosando / gap / espera entre nutrientes', 'Dosando / gap'] },
            { cells: ['Fase 1', 'Recirculação pós-sequência', 'Recirculação pós-dose'] },
            { cells: ['Apaga-se', 'Ao terminar a recirculação ou a sequência sem recirculação', 'Ao terminar a recirculação pH'] },
          ],
        },
      },
      {
        id: 'power',
        title: 'Se a energia cair no meio',
        accent: 'warn',
        paragraphs: [
          'Sem alimentação, as bombas desligam. No boot, o Core limpa o estado em RAM, desliga saídas e verifica se há plano aberto em NVS. Se houver, calcula falta = planned − delivered e retoma só isso.',
        ],
        steps: [
          { title: 'Entre pulsos ou entre nutrientes', body: 'Retoma bem. Os pedaços já fechados estão em NVS.' },
          { title: 'No meio de um pulso ON', body: 'Esse pedaço não é contabilizado: o ledger só soma no OFF. Ao reiniciar, esse chunk é dosado de novo. Pode haver sobredose de até ~1 pulse_ml.' },
          { title: 'Na recirculação', body: 'Retoma só a recirculação. Não volta a dosar o que já fechou.' },
          { title: 'Sem vazão calibrada ao retomar', body: 'O plano aberto se conserva, mas aquele relé não retoma até haver ml/s válido.' },
        ],
        callouts: [
          {
            variant: 'warning',
            title: 'O elo fraco do ledger',
            body: 'Um pulso pela metade deixa líquido físico sem contabilizar. O sistema não “adivinha” quantos ml saíram antes do corte: só conhece os pedaços fechados.',
          },
        ],
      },
      {
        id: 'learn',
        title: 'Aprendizado de K após um corte',
        accent: 'ph',
        paragraphs: [
          'Um ciclo quebrado não é um ciclo de aprendizado. Ao retomar, EC e pH pulam a atualização de K.',
        ],
        table: {
          headers: ['Loop', 'O que faz ao retomar', 'Efeito'],
          rows: [
            { cells: ['EC', 'Coloca ecGainLearnPending em falso', 'Ao fechar a sequência não atualiza K'] },
            { cells: ['pH', 'Coloca phDoseSkipLearn_ em verdadeiro', 'Após a recirculação não aprende K ácido/base'] },
          ],
        },
        bullets: [
          'O EC ou pH de antes do corte já não é um “antes” confiável.',
          'A dose retomada pode não ser o plano original completo (sobretudo se um pulso ficou pela metade).',
          'O próximo ciclo limpo, sem corte, volta a poder aprender K normalmente.',
        ],
      },
      {
        id: 'operator',
        title: 'O que o operador deve fazer',
        accent: 'danger',
        bullets: [
          'Depois de um reinício no meio do Auto, olhe o serial ou o estado de operação: deve aparecer retoma de dose ou de recirculação.',
          'Se o corte foi no meio de um pulso, espere um possível excesso de até um pulse_ml e confirme EC/pH antes de armar outra correção grande.',
          'Não apague o plano NVS à mão para “forçar idle” enquanto uma bomba ainda podia seguir o resume: primeiro desarme o Auto e confirme saídas OFF.',
          'Calibre a vazão. Sem ml/s real, o ledger conta tempo, não líquido.',
        ],
      },
    ],
    prev: { href: '/support/falhas', label: 'Quando algo falha' },
    next: { href: '/support/limites', label: 'Gargalos e elo fraco' },
    help,
  },

  limites: {
    slug: 'limites',
    title: 'Gargalos e elo fraco',
    subtitle: 'Onde o sistema atrasa, e que elo parte o resto',
    breadcrumb: 'Limites',
    sections: [
      {
        id: 'chain',
        title: 'A cadeia, da sonda à planta',
        accent: 'brand',
        layers: [
          { title: '1. Sonda e cabo', body: 'pH/temperatura por Modbus, EC analógica, níveis pelo expansor, vazão por pulsos. Se este elo mente, tudo o que vem acima mente com ele.', accent: 'ph' },
          { title: '2. Core', body: 'Lê, decide Auto EC/pH, corre regras e fala com os Atlas. É a única verdade da planta.', accent: 'ec' },
          { title: '3. Atlas', body: 'Move relés por rádio local. Sem enlace, a ordem não chega mesmo que o dashboard a tenha pedido.', accent: 'wait' },
          { title: '4. Rede e nuvem', body: 'Wi-Fi, MQTT, ponte e banco de dados. Servem para ver e mandar. Não substituem o Core.', accent: 'brand' },
          { title: '5. Web e HMI', body: 'Mostram e configuram. Uma tela correta não corrige uma sonda incorreta.', accent: 'neutral' },
        ],
      },
      {
        id: 'bottlenecks',
        title: 'Gargalos',
        accent: 'warn',
        table: {
          headers: ['Gargalo', 'Como se nota', 'O que o alivia'],
          rows: [
            { cells: ['Um só Core por instalação', 'Toda a planta depende desse equipamento', 'Não repartir a mesma decisão entre telas'] },
            { cells: ['Barramento Modbus compartilhado', 'Timeout ou resposta inválida derruba pH e temperatura', 'Cabo curto, A/B certos, alimentação estável'] },
            { cells: ['Rádio até os Atlas', 'Relé pedido e não executado', 'Atlas online, mesma cobertura, sem reinícios no escuro'] },
            { cells: ['MQTT e uma só ponte', 'Dashboard atrasado ou comandos que não voltam', 'Confirmar broker, ponte e hora da amostra'] },
            { cells: ['Memória do Core', 'Reinícios ou enlaces que caem sob carga', 'Não tratar um reinício como falha da sonda'] },
            { cells: ['Tipagem defasada', 'A web diz recirculação pronta e o Core não a tem', 'Voltar a gravar a tipagem e olhar o estado do Core'] },
          ],
        },
      },
      {
        id: 'weak',
        title: 'O elo mais fraco hoje',
        accent: 'danger',
        paragraphs: [
          'A cadeia parte primeiro onde uma leitura falsa ainda pode parecer um número útil, ou onde uma saída fica ligada porque ninguém publicou o estado final.',
        ],
        bullets: [
          'pH Modbus instável: sem pH válido não há Auto pH honesto, e a temperatura da água também depende desse enlace.',
          'Níveis offline: o interlock bloqueia a dose, o que está certo, mas a planta não opera em automático até recuperar as sondas.',
          'Recirculação e nível são gates distintos. Misturá-los numa só frase faz o operador crer que “tudo OK” autoriza dosar.',
          'Uma bomba girando não prova que o nutriente chegou. Sem dose de teste, o histórico pode registrar um sucesso que o tanque não recebeu.',
          'O dashboard pode mostrar o último valor bom depois de a sonda já ter falhado. A hora da amostra faz parte da medida.',
          'Um pulso pela metade por corte de energia não fica no ledger: ao retomar, esse chunk pode se repetir (até ~1 pulse_ml). Detalhe em Pulsos e corte de energia.',
          'O build padrão do firmware relaxa interlocks extras de sensor. Enquanto esse build ficar na planta, a cadeia depende de o operador não dosar com uma leitura que o sistema ainda aceita na bancada.',
          'O desligamento de emergência de uma saída presa ainda depende de intervenção humana. Não é um detalhe de interface: é o elo a fechar antes de tratar a dosagem autônoma como confiança plena.',
        ],
      },
      {
        id: 'use',
        title: 'Como usar esta página',
        accent: 'neutral',
        paragraphs: [
          'Se está colocando o sistema em operação, volte a Como começar. Se uma dose não deve ocorrer, use Segurança de operação. Se já falhou, use Quando algo falha. Se o corte foi no meio do Auto EC/pH, use Pulsos e corte de energia.',
        ],
      },
    ],
    prev: { href: '/support/dosagem', label: 'Pulsos e corte de energia' },
    next: { href: '/support/arquitetura', label: 'Arquitetura' },
    help,
  },
};
