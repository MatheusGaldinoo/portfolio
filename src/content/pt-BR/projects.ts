import type { Project } from '../../types/content';

export const projects: Project[] = [
  {
    id: 'twinpulse',
    title: 'TwinPulse',
    status: 'Fev 2026 – Atual',
    description: 'Plataforma de AutoML para simplificar a criação de Gêmeos Digitais, desde a ingestão dos dados até treinamento de modelos.',
    contributions: [
      'Implementei pré-processamento customizado para permitir transformações sobre datasets.',
      'Implementei isolamento em sandbox para executar código de usuário com segurança.',
      'Refatorei a interface para adicionar tema claro e seguir os princípios de UI design.',
      'Simplifiquei componentes de análise exploratória de dados para serem mais representativos.',
      'Configurei pipelines de CI e criei o ambiente docker para cada microserviço.',
    ],
    technologies: ['Python', 'FastAPI', 'React', 'TypeScript', 'Docker'],
  },
  {
    id: 'crypto',
    title: 'Crypto Trading Bot',
    status: 'Mar 2024 – Dez 2025',
    description: 'Automação de negociação de criptomoedas com execução contínua sem necessidade de supervisão manual diária.',
    contributions: [
      'Desenvolvi heurísticas de decisão e integração com API REST do Mercado Bitcoin para mais de 600 ativos.',
      'Otimizei o tempo de ciclo do algoritmo em 80% usando paralelismo e estruturas de dados em memória.',
      'Operei instâncias independentes no Render Cloud para quatro contas ao longo de 21 meses.',
      'Automatizei ordens de compra e venda a cada cinco minutos, reduzindo intervenções manuais.',
      'Acompanhei e validei resultados analíticos com Python e Pandas em operações de alta liquidez.',
    ],
    technologies: ['Python', 'Pandas', 'Render Cloud', 'Git', 'API REST'],
  },
  {
    id: 'whatsapp',
    title: 'WhatsApp AI Assistant',
    status: 'Jul 2025 – Nov 2025',
    description: 'Assistente inteligente integrado ao WhatsApp para consulta contextual e respostas automatizadas sem troca de ferramentas.',
    contributions: [
      'Desenvolvi o backend em Python e FastAPI para receber e processar as mensagens.',
      'Integrei webhooks bidirecionais via Z-API, conectando a aplicação ao WhatsApp.',
      'Estruturei a lógica e orquestração de agentes com LangGraph para organizar as etapas de cada interação.',
      'Integrei modelos de linguagem locais servidos via Ollama ao fluxo de geração.',
      'Implementei recuperação contextual com RAG para apoiar respostas com conhecimento relevante do negócio.',
    ],
    technologies: ['Python', 'FastAPI', 'LangGraph', 'Ollama', 'Z-API'],
  },
];

export const beethere: Project = {
  id: 'beethere',
  title: 'BeeThere',
  status: 'Nov 2025 – Atual',
  description: 'Aplicativo, semifinalista da 14ª edição do Campus Mobile (Instituto Claro e USP), feito para facilitar encontros entre amigos e levar público para estabelecimentos e eventos.',
  contributions: [
    'Liderei a concepção da ideia e o time responsável pelo desenvolvimento.',
    'Conduzi a pesquisa de usuários para validação do problema (42 entrevistas e 800 respostas de formulário).',
    'Estruturei o modelo de negócio, escopo e proposta de valor com Canvas, TAP e one-page.',
    'Prototipei fluxos navegáveis no Figma e desenvolvi a interface em React e TypeScript.',
    'Apresentei presencialmente o produto em pitches para bancas e investidores.',
  ],
  technologies: ['React', 'TypeScript', 'Figma', 'Claude', 'ElevenLabs'],
};
