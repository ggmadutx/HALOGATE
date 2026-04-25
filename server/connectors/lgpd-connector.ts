/**
 * LGPD (Lei Geral de Proteção de Dados) Regional Connector
 *
 * Brazilian General Data Protection Law compliance service
 * Provides ANPD reporting, DSAR handling, cross-border transfers,
 * and full Portuguese-language template library.
 */

// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

export interface LGPDComplianceStatus {
  overallScore: number;
  categories: LGPDComplianceCategory[];
  lastAssessmentDate: string;
  nextReviewDate: string;
  dpoAssigned: boolean;
  anpdRegistrationStatus: "registered" | "pending" | "not_required" | "not_registered";
}

export interface LGPDComplianceCategory {
  id: string;
  name: string;
  namePt: string;
  score: number;
  status: "compliant" | "partial" | "non_compliant" | "not_assessed";
  items: LGPDComplianceItem[];
}

export interface LGPDComplianceItem {
  id: string;
  article: string;
  requirement: string;
  requirementPt: string;
  status: "compliant" | "partial" | "non_compliant" | "not_assessed";
  evidence?: string;
  notes?: string;
}

export interface LGPDLegalBasis {
  id: string;
  code: string;
  name: string;
  namePt: string;
  article: string;
  description: string;
  descriptionPt: string;
  conditions: string[];
  conditionsPt: string[];
  examples: string[];
  examplesPt: string[];
}

export interface LGPDDataSubjectRight {
  id: string;
  code: string;
  name: string;
  namePt: string;
  article: string;
  description: string;
  descriptionPt: string;
  slaDays: number;
  processingSteps: string[];
  processingStepsPt: string[];
  requiredEvidence: string[];
}

export interface ANPDBreachReport {
  id: string;
  incidentId: string;
  reportType: "initial" | "followup" | "final";
  submissionDate: string;
  deadline72h: string;
  organizationInfo: {
    razaoSocial: string;
    cnpj: string;
    endereco: string;
    responsavel: string;
    email: string;
    telefone: string;
  };
  encarregadoInfo: {
    nome: string;
    email: string;
    telefone: string;
  };
  incidentDetails: {
    dataIdentificacao: string;
    dataOcorrencia: string;
    naturezaIncidente: string;
    dadosAfetados: string[];
    numeroTitularesAfetados: number;
    categoriasTitulares: string[];
    consequenciasPotenciais: string[];
    medidasAdotadas: string[];
    comunicacaoTitulares: boolean;
    dataComunicacaoTitulares?: string;
  };
  riskAssessment: {
    nivelRisco: "baixo" | "medio" | "alto" | "critico";
    justificativaRisco: string;
    impactoTitulares: string;
  };
  status: "draft" | "submitted" | "acknowledged" | "closed";
}

export interface LGPDCrossBorderTransfer {
  id: string;
  destinationCountry: string;
  destinationCountryPt: string;
  legalMechanism: "adequacy" | "sccs" | "bcr" | "consent" | "contract" | "cooperation";
  legalMechanismPt: string;
  dataCategories: string[];
  processingPurposes: string[];
  recipientType: string;
  riskLevel: "low" | "medium" | "high";
  tiaRequired: boolean;
  tiaCompleted: boolean;
  approvalStatus: "approved" | "pending" | "rejected" | "review_required";
  validUntil?: string;
}

export interface LGPDRoPA {
  id: string;
  orgId: string;
  generatedAt: string;
  version: string;
  processingActivities: LGPDProcessingActivity[];
  totalActivities: number;
  lastUpdated: string;
}

export interface LGPDProcessingActivity {
  id: string;
  nome: string;
  finalidade: string;
  baseJuridica: string;
  categoriasDados: string[];
  categoriasTitulares: string[];
  destinatarios: string[];
  transferenciaInternacional: boolean;
  prazoRetencao: string;
  medidasSeguranca: string[];
  responsavel: string;
  dataUltimaRevisao: string;
}

export interface DPOInfo {
  id: string;
  orgId: string;
  nome: string;
  cargo: string;
  email: string;
  telefone: string;
  endereco: string;
  publiclyDisclosed: boolean;
  disclosureUrl?: string;
  qualifications: string[];
  appointmentDate: string;
  lastTrainingDate?: string;
}

// ============================================================================
// LEGAL BASIS MAPPING (Article 7)
// ============================================================================

export const LGPD_LEGAL_BASES: LGPDLegalBasis[] = [
  {
    id: "lgpd-lb-001",
    code: "CONSENT",
    name: "Consent",
    namePt: "Consentimento do Titular",
    article: "Art. 7º, I",
    description:
      "Processing with the express, informed consent of the data subject for specific purposes",
    descriptionPt:
      "Tratamento mediante o consentimento expresso, informado e específico do titular dos dados para finalidades determinadas",
    conditions: [
      "Must be free, informed, and unambiguous",
      "Must be specific to defined purposes",
      "Can be withdrawn at any time",
      "Must be documented and provable",
    ],
    conditionsPt: [
      "Deve ser livre, informado e inequívoco",
      "Deve ser específico para finalidades determinadas",
      "Pode ser revogado a qualquer momento",
      "Deve ser documentado e comprovável",
    ],
    examples: ["Marketing communications", "Cookie consent", "Newsletter subscriptions"],
    examplesPt: [
      "Comunicações de marketing",
      "Consentimento de cookies",
      "Assinaturas de newsletter",
    ],
  },
  {
    id: "lgpd-lb-002",
    code: "LEGAL_OBLIGATION",
    name: "Legal Obligation",
    namePt: "Cumprimento de Obrigação Legal",
    article: "Art. 7º, II",
    description: "Processing necessary to comply with a legal or regulatory obligation",
    descriptionPt:
      "Tratamento necessário para o cumprimento de obrigação legal ou regulatória pelo controlador",
    conditions: [
      "Legal obligation must be clearly identified",
      "Processing must be necessary, not optional",
      "Scope limited to what law requires",
    ],
    conditionsPt: [
      "A obrigação legal deve ser claramente identificada",
      "O tratamento deve ser necessário, não opcional",
      "Escopo limitado ao que a lei exige",
    ],
    examples: ["Tax record retention", "Employment records", "Anti-money laundering"],
    examplesPt: [
      "Retenção de registros fiscais",
      "Registros trabalhistas",
      "Prevenção à lavagem de dinheiro",
    ],
  },
  {
    id: "lgpd-lb-003",
    code: "PUBLIC_ADMINISTRATION",
    name: "Public Administration",
    namePt: "Administração Pública",
    article: "Art. 7º, III",
    description: "Processing by public administration for execution of public policies",
    descriptionPt:
      "Tratamento pela administração pública para execução de políticas públicas previstas em leis ou regulamentos",
    conditions: [
      "Applies only to public sector entities",
      "Must relate to defined public policies",
      "Policies must be legally established",
    ],
    conditionsPt: [
      "Aplica-se apenas a entidades do setor público",
      "Deve relacionar-se a políticas públicas definidas",
      "Políticas devem ser legalmente estabelecidas",
    ],
    examples: ["Public health programs", "Social benefits", "Census data"],
    examplesPt: ["Programas de saúde pública", "Benefícios sociais", "Dados censitários"],
  },
  {
    id: "lgpd-lb-004",
    code: "RESEARCH",
    name: "Research",
    namePt: "Realização de Estudos",
    article: "Art. 7º, IV",
    description:
      "Processing for research by authorized research bodies, preferably with anonymization",
    descriptionPt:
      "Tratamento para realização de estudos por órgão de pesquisa, garantida, sempre que possível, a anonimização dos dados",
    conditions: [
      "Conducted by authorized research bodies",
      "Anonymization preferred when possible",
      "Research purpose must be legitimate",
    ],
    conditionsPt: [
      "Conduzido por órgãos de pesquisa autorizados",
      "Anonimização preferida quando possível",
      "Propósito da pesquisa deve ser legítimo",
    ],
    examples: ["Academic research", "Public health studies", "Statistical analysis"],
    examplesPt: ["Pesquisa acadêmica", "Estudos de saúde pública", "Análise estatística"],
  },
  {
    id: "lgpd-lb-005",
    code: "CONTRACT",
    name: "Contract Execution",
    namePt: "Execução de Contrato",
    article: "Art. 7º, V",
    description:
      "Processing necessary for contract execution or preliminary procedures at data subject request",
    descriptionPt:
      "Tratamento necessário para execução de contrato ou procedimentos preliminares a pedido do titular",
    conditions: [
      "Contract must exist or be in formation",
      "Data subject must be a party to contract",
      "Processing must be necessary for contract",
    ],
    conditionsPt: [
      "Contrato deve existir ou estar em formação",
      "Titular deve ser parte do contrato",
      "Tratamento deve ser necessário para o contrato",
    ],
    examples: ["Service delivery", "Purchase fulfillment", "Account management"],
    examplesPt: ["Prestação de serviços", "Cumprimento de compras", "Gestão de contas"],
  },
  {
    id: "lgpd-lb-006",
    code: "JUDICIAL",
    name: "Judicial Proceedings",
    namePt: "Exercício de Direitos em Processo",
    article: "Art. 7º, VI",
    description:
      "Processing for exercise of rights in judicial, administrative, or arbitration proceedings",
    descriptionPt:
      "Tratamento para exercício regular de direitos em processo judicial, administrativo ou arbitral",
    conditions: [
      "Active legal proceedings exist",
      "Processing relates to rights defense",
      "Proportional to proceeding needs",
    ],
    conditionsPt: [
      "Existem processos legais ativos",
      "Tratamento relacionado à defesa de direitos",
      "Proporcional às necessidades do processo",
    ],
    examples: ["Litigation support", "Regulatory investigations", "Arbitration"],
    examplesPt: ["Suporte a litígios", "Investigações regulatórias", "Arbitragem"],
  },
  {
    id: "lgpd-lb-007",
    code: "LIFE_PROTECTION",
    name: "Life/Safety Protection",
    namePt: "Proteção da Vida",
    article: "Art. 7º, VII",
    description:
      "Processing for protection of life or physical safety of data subject or third party",
    descriptionPt:
      "Tratamento para proteção da vida ou da incolumidade física do titular ou de terceiro",
    conditions: [
      "Genuine threat to life or safety exists",
      "Processing is necessary for protection",
      "No less intrusive alternative available",
    ],
    conditionsPt: [
      "Existe ameaça genuína à vida ou segurança",
      "Tratamento é necessário para proteção",
      "Não há alternativa menos intrusiva disponível",
    ],
    examples: ["Emergency contacts", "Medical emergencies", "Safety alerts"],
    examplesPt: ["Contatos de emergência", "Emergências médicas", "Alertas de segurança"],
  },
  {
    id: "lgpd-lb-008",
    code: "HEALTH",
    name: "Health Protection",
    namePt: "Tutela da Saúde",
    article: "Art. 7º, VIII",
    description:
      "Processing for health protection in procedures by health professionals or authorities",
    descriptionPt:
      "Tratamento para tutela da saúde, exclusivamente, em procedimento realizado por profissionais de saúde ou autoridades sanitárias",
    conditions: [
      "Health-related purpose only",
      "Performed by health professionals/authorities",
      "Necessary for health services",
    ],
    conditionsPt: [
      "Apenas para fins relacionados à saúde",
      "Realizado por profissionais de saúde ou autoridades",
      "Necessário para serviços de saúde",
    ],
    examples: ["Patient care", "Health monitoring", "Epidemiological surveillance"],
    examplesPt: ["Atendimento ao paciente", "Monitoramento de saúde", "Vigilância epidemiológica"],
  },
  {
    id: "lgpd-lb-009",
    code: "LEGITIMATE_INTEREST",
    name: "Legitimate Interest",
    namePt: "Legítimo Interesse",
    article: "Art. 7º, IX",
    description:
      "Processing necessary for legitimate interests of controller or third party, except where overridden by data subject rights",
    descriptionPt:
      "Tratamento necessário para atender aos interesses legítimos do controlador ou de terceiro, exceto quando prevalecerem direitos e liberdades fundamentais do titular",
    conditions: [
      "Interest must be legitimate and specific",
      "Processing must be necessary",
      "Balance test with data subject rights",
      "Documented legitimate interest assessment",
    ],
    conditionsPt: [
      "Interesse deve ser legítimo e específico",
      "Tratamento deve ser necessário",
      "Teste de balanceamento com direitos do titular",
      "Avaliação de interesse legítimo documentada",
    ],
    examples: ["Fraud prevention", "Network security", "Direct marketing to existing customers"],
    examplesPt: [
      "Prevenção de fraudes",
      "Segurança de rede",
      "Marketing direto a clientes existentes",
    ],
  },
  {
    id: "lgpd-lb-010",
    code: "CREDIT_PROTECTION",
    name: "Credit Protection",
    namePt: "Proteção do Crédito",
    article: "Art. 7º, X",
    description:
      "Processing for credit protection purposes, as regulated by applicable legislation",
    descriptionPt:
      "Tratamento para proteção do crédito, inclusive quanto ao disposto na legislação pertinente",
    conditions: [
      "Credit protection purpose only",
      "Comply with credit protection laws",
      "Proportional to credit assessment needs",
    ],
    conditionsPt: [
      "Apenas para fins de proteção do crédito",
      "Cumprir leis de proteção ao crédito",
      "Proporcional às necessidades de avaliação de crédito",
    ],
    examples: ["Credit scoring", "Debt collection", "Credit bureau reporting"],
    examplesPt: [
      "Pontuação de crédito",
      "Cobrança de dívidas",
      "Relatórios para bureaus de crédito",
    ],
  },
];

// ============================================================================
// DATA SUBJECT RIGHTS (Articles 17-22)
// ============================================================================

export const LGPD_DATA_SUBJECT_RIGHTS: LGPDDataSubjectRight[] = [
  {
    id: "lgpd-dsr-001",
    code: "CONFIRMATION",
    name: "Confirmation of Processing",
    namePt: "Confirmação de Tratamento",
    article: "Art. 18, I",
    description: "Right to obtain confirmation of whether personal data is being processed",
    descriptionPt: "Direito de obter do controlador a confirmação da existência de tratamento",
    slaDays: 15,
    processingSteps: [
      "Verify requester identity",
      "Search all data repositories",
      "Compile confirmation response",
      "Provide response in accessible format",
    ],
    processingStepsPt: [
      "Verificar identidade do solicitante",
      "Pesquisar todos os repositórios de dados",
      "Compilar resposta de confirmação",
      "Fornecer resposta em formato acessível",
    ],
    requiredEvidence: ["Identity verification", "Repository search logs", "Response copy"],
  },
  {
    id: "lgpd-dsr-002",
    code: "ACCESS",
    name: "Data Access",
    namePt: "Acesso aos Dados",
    article: "Art. 18, II",
    description: "Right to access personal data held by the controller",
    descriptionPt: "Direito de acesso aos dados pessoais tratados pelo controlador",
    slaDays: 15,
    processingSteps: [
      "Verify requester identity",
      "Extract all personal data",
      "Format data in readable manner",
      "Provide complete data package",
    ],
    processingStepsPt: [
      "Verificar identidade do solicitante",
      "Extrair todos os dados pessoais",
      "Formatar dados de maneira legível",
      "Fornecer pacote completo de dados",
    ],
    requiredEvidence: ["Identity verification", "Data extraction logs", "Data package delivered"],
  },
  {
    id: "lgpd-dsr-003",
    code: "RECTIFICATION",
    name: "Data Rectification",
    namePt: "Correção de Dados",
    article: "Art. 18, III",
    description: "Right to correct incomplete, inaccurate, or outdated personal data",
    descriptionPt: "Direito de correção de dados incompletos, inexatos ou desatualizados",
    slaDays: 15,
    processingSteps: [
      "Verify requester identity",
      "Review rectification request",
      "Validate correct information",
      "Update all relevant systems",
      "Confirm changes to data subject",
    ],
    processingStepsPt: [
      "Verificar identidade do solicitante",
      "Revisar solicitação de correção",
      "Validar informações corretas",
      "Atualizar todos os sistemas relevantes",
      "Confirmar alterações ao titular",
    ],
    requiredEvidence: [
      "Identity verification",
      "Before/after data comparison",
      "System update logs",
    ],
  },
  {
    id: "lgpd-dsr-004",
    code: "ANONYMIZATION",
    name: "Anonymization/Blocking/Deletion",
    namePt: "Anonimização, Bloqueio ou Eliminação",
    article: "Art. 18, IV",
    description:
      "Right to anonymization, blocking, or deletion of unnecessary, excessive, or non-compliant data",
    descriptionPt:
      "Direito de anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade",
    slaDays: 15,
    processingSteps: [
      "Verify requester identity",
      "Assess data necessity and compliance",
      "Apply appropriate measure (anonymize/block/delete)",
      "Document action taken",
      "Notify third parties if applicable",
    ],
    processingStepsPt: [
      "Verificar identidade do solicitante",
      "Avaliar necessidade e conformidade dos dados",
      "Aplicar medida apropriada (anonimizar/bloquear/eliminar)",
      "Documentar ação tomada",
      "Notificar terceiros se aplicável",
    ],
    requiredEvidence: [
      "Identity verification",
      "Necessity assessment",
      "Deletion certificates",
      "Third-party notifications",
    ],
  },
  {
    id: "lgpd-dsr-005",
    code: "PORTABILITY",
    name: "Data Portability",
    namePt: "Portabilidade de Dados",
    article: "Art. 18, V",
    description: "Right to data portability to another service or product provider",
    descriptionPt: "Direito de portabilidade dos dados a outro fornecedor de serviço ou produto",
    slaDays: 15,
    processingSteps: [
      "Verify requester identity",
      "Extract portable data",
      "Format in structured, machine-readable format",
      "Securely transfer to designated recipient",
      "Confirm successful portability",
    ],
    processingStepsPt: [
      "Verificar identidade do solicitante",
      "Extrair dados portáveis",
      "Formatar em formato estruturado e legível por máquina",
      "Transferir com segurança para destinatário designado",
      "Confirmar portabilidade bem-sucedida",
    ],
    requiredEvidence: ["Identity verification", "Exported data package", "Transfer confirmation"],
  },
  {
    id: "lgpd-dsr-006",
    code: "DELETION",
    name: "Deletion of Consent-based Data",
    namePt: "Eliminação de Dados Tratados com Consentimento",
    article: "Art. 18, VI",
    description: "Right to deletion of personal data processed based on consent",
    descriptionPt:
      "Direito de eliminação dos dados pessoais tratados com o consentimento do titular",
    slaDays: 15,
    processingSteps: [
      "Verify requester identity",
      "Identify consent-based processing",
      "Delete personal data from all systems",
      "Generate destruction certificate",
      "Confirm deletion to data subject",
    ],
    processingStepsPt: [
      "Verificar identidade do solicitante",
      "Identificar tratamento baseado em consentimento",
      "Eliminar dados pessoais de todos os sistemas",
      "Gerar certificado de destruição",
      "Confirmar eliminação ao titular",
    ],
    requiredEvidence: ["Identity verification", "Consent records", "Destruction certificates"],
  },
  {
    id: "lgpd-dsr-007",
    code: "SHARING_INFO",
    name: "Sharing Information",
    namePt: "Informação sobre Compartilhamento",
    article: "Art. 18, VII",
    description: "Right to information about entities with which data has been shared",
    descriptionPt:
      "Direito de informação sobre as entidades públicas e privadas com as quais o controlador realizou uso compartilhado de dados",
    slaDays: 15,
    processingSteps: [
      "Verify requester identity",
      "Compile list of data recipients",
      "Include sharing purposes and dates",
      "Provide clear, complete response",
    ],
    processingStepsPt: [
      "Verificar identidade do solicitante",
      "Compilar lista de destinatários de dados",
      "Incluir finalidades e datas de compartilhamento",
      "Fornecer resposta clara e completa",
    ],
    requiredEvidence: ["Identity verification", "Sharing records", "Response documentation"],
  },
  {
    id: "lgpd-dsr-008",
    code: "CONSENT_INFO",
    name: "Consent Consequence Information",
    namePt: "Informação sobre Consequências do Não-Consentimento",
    article: "Art. 18, VIII",
    description:
      "Right to information about the possibility and consequences of not providing consent",
    descriptionPt:
      "Direito de informação sobre a possibilidade de não fornecer consentimento e sobre as consequências da negativa",
    slaDays: 15,
    processingSteps: [
      "Verify requester identity",
      "Document consent requirements",
      "Explain consequences clearly",
      "Provide alternatives if available",
    ],
    processingStepsPt: [
      "Verificar identidade do solicitante",
      "Documentar requisitos de consentimento",
      "Explicar consequências claramente",
      "Fornecer alternativas se disponíveis",
    ],
    requiredEvidence: ["Identity verification", "Consent documentation", "Consequence explanation"],
  },
  {
    id: "lgpd-dsr-009",
    code: "CONSENT_WITHDRAWAL",
    name: "Consent Withdrawal",
    namePt: "Revogação do Consentimento",
    article: "Art. 18, IX",
    description: "Right to withdraw consent at any time through free and easy procedure",
    descriptionPt:
      "Direito de revogação do consentimento mediante manifestação expressa, por procedimento gratuito e facilitado",
    slaDays: 15,
    processingSteps: [
      "Verify requester identity",
      "Record consent withdrawal",
      "Stop relevant processing immediately",
      "Update all systems and records",
      "Confirm withdrawal to data subject",
    ],
    processingStepsPt: [
      "Verificar identidade do solicitante",
      "Registrar revogação do consentimento",
      "Interromper tratamento relevante imediatamente",
      "Atualizar todos os sistemas e registros",
      "Confirmar revogação ao titular",
    ],
    requiredEvidence: ["Identity verification", "Withdrawal record", "Processing cessation logs"],
  },
  {
    id: "lgpd-dsr-010",
    code: "OPPOSITION",
    name: "Opposition to Processing",
    namePt: "Oposição ao Tratamento",
    article: "Art. 18, § 2º",
    description:
      "Right to oppose processing based on legitimate interest or other non-consent bases",
    descriptionPt:
      "Direito de oposição ao tratamento realizado com fundamento em outras hipóteses legais",
    slaDays: 15,
    processingSteps: [
      "Verify requester identity",
      "Review opposition grounds",
      "Assess balance of interests",
      "Decide on opposition",
      "Communicate decision with reasoning",
    ],
    processingStepsPt: [
      "Verificar identidade do solicitante",
      "Revisar fundamentos da oposição",
      "Avaliar balanço de interesses",
      "Decidir sobre a oposição",
      "Comunicar decisão com fundamentação",
    ],
    requiredEvidence: ["Identity verification", "Opposition assessment", "Decision documentation"],
  },
];

// ============================================================================
// PORTUGUESE LANGUAGE TEMPLATES
// ============================================================================

export const LGPD_COMMUNICATION_TEMPLATES = {
  // DSAR Response Templates
  dsarAcknowledgment: {
    subject: "Confirmação de Recebimento - Solicitação de Direitos LGPD",
    body: `Prezado(a) {nome_titular},

Confirmamos o recebimento da sua solicitação de exercício de direitos em {data_recebimento}.

Número do Protocolo: {numero_protocolo}
Tipo de Solicitação: {tipo_solicitacao}

Sua solicitação será analisada e respondida no prazo de 15 (quinze) dias, conforme estabelecido pela Lei Geral de Proteção de Dados (Lei 13.709/2018).

Para acompanhar o status da sua solicitação, utilize o número de protocolo informado.

Em caso de dúvidas, entre em contato com nosso Encarregado de Proteção de Dados:
{nome_encarregado}
{email_encarregado}
{telefone_encarregado}

Atenciosamente,
{nome_organizacao}`,
  },

  dsarCompletion: {
    subject: "Resposta à Solicitação - Direitos LGPD #{numero_protocolo}",
    body: `Prezado(a) {nome_titular},

Em resposta à sua solicitação de {tipo_solicitacao} protocolada em {data_recebimento}, informamos que:

{resposta_detalhada}

{acao_tomada}

Caso tenha dúvidas sobre esta resposta ou deseje exercer outros direitos, entre em contato com nosso Encarregado de Proteção de Dados.

Encarregado de Proteção de Dados:
{nome_encarregado}
{email_encarregado}

Base Legal: Lei 13.709/2018 (LGPD)

Atenciosamente,
{nome_organizacao}`,
  },

  dsarDenial: {
    subject: "Comunicação sobre Solicitação - Direitos LGPD #{numero_protocolo}",
    body: `Prezado(a) {nome_titular},

Em análise à sua solicitação de {tipo_solicitacao} protocolada em {data_recebimento}, informamos que não foi possível atender ao pedido pelos seguintes motivos:

{motivo_negativa}

Base Legal: {base_legal}

Você tem o direito de:
- Solicitar esclarecimentos adicionais sobre esta decisão
- Apresentar nova solicitação com informações complementares
- Apresentar reclamação à Autoridade Nacional de Proteção de Dados (ANPD)

Para exercer estes direitos, entre em contato com nosso Encarregado de Proteção de Dados:
{nome_encarregado}
{email_encarregado}

Atenciosamente,
{nome_organizacao}`,
  },

  // Breach Notification Templates
  breachNotificationTitular: {
    subject: "Comunicação de Incidente de Segurança - Importante",
    body: `Prezado(a) Titular,

Comunicamos que identificamos um incidente de segurança que pode ter afetado seus dados pessoais em nossa base de dados.

Data de Identificação: {data_identificacao}
Natureza do Incidente: {natureza_incidente}

Dados Potencialmente Afetados:
{dados_afetados}

Riscos e Consequências Potenciais:
{riscos_consequencias}

Medidas Adotadas:
{medidas_adotadas}

Recomendações para Titulares:
{recomendacoes_titulares}

Lamentamos o ocorrido e reafirmamos nosso compromisso com a proteção de seus dados pessoais.

Para esclarecimentos adicionais, entre em contato:
{nome_encarregado}
{email_encarregado}
{telefone_encarregado}

Este comunicado atende ao disposto no Art. 48 da Lei 13.709/2018 (LGPD).

Atenciosamente,
{nome_organizacao}`,
  },

  breachNotificationANPD: {
    subject: "Comunicação de Incidente de Segurança - Art. 48 LGPD",
    template: "anpd_breach_report_template",
  },

  // DPO Notification Templates
  dpoAppointmentNotification: {
    subject: "Nomeação de Encarregado de Proteção de Dados",
    body: `Comunicamos que {nome_organizacao} nomeou Encarregado de Proteção de Dados (DPO) conforme Art. 41 da LGPD:

Nome: {nome_encarregado}
E-mail: {email_encarregado}
Telefone: {telefone_encarregado}

O Encarregado é responsável por:
- Aceitar reclamações e comunicações dos titulares
- Prestar esclarecimentos e adotar providências
- Receber comunicações da ANPD e adotar providências
- Orientar funcionários sobre práticas de proteção de dados
- Executar demais atribuições determinadas pelo controlador

Esta informação está disponível publicamente em: {url_divulgacao}

{nome_organizacao}`,
  },

  // Consent Templates
  consentRequest: {
    title: "Solicitação de Consentimento",
    body: `{nome_organizacao} solicita seu consentimento para o tratamento de dados pessoais conforme descrito abaixo:

Finalidade(s):
{finalidades}

Dados Pessoais Coletados:
{dados_coletados}

Período de Retenção: {periodo_retencao}

Base Legal: Art. 7º, I da Lei 13.709/2018 (LGPD)

Você pode retirar seu consentimento a qualquer momento através de {canal_revogacao}.

Ao consentir, você declara estar ciente de que:
- Seus dados serão tratados apenas para as finalidades informadas
- Você pode solicitar acesso, correção ou exclusão de seus dados
- Você pode revogar este consentimento a qualquer momento
- Nosso Encarregado está disponível para esclarecer dúvidas

[ ] Li e concordo com o tratamento de meus dados pessoais conforme descrito`,
  },

  // Privacy Notice Template
  privacyNoticeIntro: {
    title: "Aviso de Privacidade",
    intro: `A {nome_organizacao} ("nós" ou "Controlador") está comprometida com a proteção de seus dados pessoais. Este Aviso de Privacidade explica como coletamos, usamos, compartilhamos e protegemos suas informações, em conformidade com a Lei Geral de Proteção de Dados (Lei 13.709/2018).`,
  },
};

// ============================================================================
// ANPD BREACH NOTIFICATION SERVICE
// ============================================================================

export function generateANPDBreachReport(incident: {
  id: string;
  orgInfo: ANPDBreachReport["organizationInfo"];
  dpoInfo: ANPDBreachReport["encarregadoInfo"];
  incidentDetails: ANPDBreachReport["incidentDetails"];
  riskAssessment: ANPDBreachReport["riskAssessment"];
}): ANPDBreachReport {
  const now = new Date();
  const deadline = new Date(now.getTime() + 72 * 60 * 60 * 1000); // 72 hours

  return {
    id: `anpd-${Date.now()}`,
    incidentId: incident.id,
    reportType: "initial",
    submissionDate: now.toISOString(),
    deadline72h: deadline.toISOString(),
    organizationInfo: incident.orgInfo,
    encarregadoInfo: incident.dpoInfo,
    incidentDetails: incident.incidentDetails,
    riskAssessment: incident.riskAssessment,
    status: "draft",
  };
}

// ============================================================================
// CROSS-BORDER TRANSFER ASSESSMENT
// ============================================================================

export const LGPD_CROSS_BORDER_MECHANISMS = [
  {
    id: "lgpd-cbm-001",
    code: "adequacy",
    name: "Adequacy Decision",
    namePt: "Decisão de Adequação",
    article: "Art. 33, I",
    description: "Transfer to countries with adequate level of protection recognized by ANPD",
    descriptionPt: "Transferência para países com nível adequado de proteção reconhecido pela ANPD",
    requiresTIA: false,
  },
  {
    id: "lgpd-cbm-002",
    code: "sccs",
    name: "Standard Contractual Clauses",
    namePt: "Cláusulas Contratuais Padrão",
    article: "Art. 33, II, b",
    description: "Transfer with contractual clauses approved by ANPD",
    descriptionPt: "Transferência com cláusulas contratuais padrão aprovadas pela ANPD",
    requiresTIA: true,
  },
  {
    id: "lgpd-cbm-003",
    code: "bcr",
    name: "Binding Corporate Rules",
    namePt: "Normas Corporativas Globais",
    article: "Art. 33, II, c",
    description: "Intra-group transfers with approved binding corporate rules",
    descriptionPt: "Transferências intragrupo com normas corporativas globais aprovadas",
    requiresTIA: true,
  },
  {
    id: "lgpd-cbm-004",
    code: "consent",
    name: "Specific Consent",
    namePt: "Consentimento Específico",
    article: "Art. 33, VIII",
    description: "Transfer with specific, prominent consent of data subject",
    descriptionPt: "Transferência com consentimento específico e em destaque do titular",
    requiresTIA: false,
  },
  {
    id: "lgpd-cbm-005",
    code: "contract",
    name: "Contract Execution",
    namePt: "Execução de Contrato",
    article: "Art. 33, IV",
    description: "Transfer necessary for contract execution with data subject",
    descriptionPt: "Transferência necessária para execução de contrato com o titular",
    requiresTIA: false,
  },
  {
    id: "lgpd-cbm-006",
    code: "cooperation",
    name: "International Cooperation",
    namePt: "Cooperação Internacional",
    article: "Art. 33, III",
    description: "Transfer for international legal cooperation between public bodies",
    descriptionPt: "Transferência para cooperação jurídica internacional entre órgãos públicos",
    requiresTIA: false,
  },
];

// ============================================================================
// COMPLIANCE CHECKLIST
// ============================================================================

export function getLGPDComplianceChecklist(): LGPDComplianceStatus {
  return {
    overallScore: 0,
    categories: [
      {
        id: "governance",
        name: "Governance & Accountability",
        namePt: "Governança e Responsabilidade",
        score: 0,
        status: "not_assessed",
        items: [
          {
            id: "gov-001",
            article: "Art. 41",
            requirement: "Appoint Data Protection Officer (Encarregado)",
            requirementPt: "Nomear Encarregado de Proteção de Dados",
            status: "not_assessed",
          },
          {
            id: "gov-002",
            article: "Art. 41, § 1º",
            requirement: "Publicly disclose DPO contact information",
            requirementPt: "Divulgar publicamente informações de contato do Encarregado",
            status: "not_assessed",
          },
          {
            id: "gov-003",
            article: "Art. 50",
            requirement: "Implement privacy governance program",
            requirementPt: "Implementar programa de governança em privacidade",
            status: "not_assessed",
          },
          {
            id: "gov-004",
            article: "Art. 37",
            requirement: "Maintain Records of Processing Activities (RoPA)",
            requirementPt: "Manter Registro das Operações de Tratamento (ROPA)",
            status: "not_assessed",
          },
        ],
      },
      {
        id: "legal-basis",
        name: "Legal Basis & Consent",
        namePt: "Base Legal e Consentimento",
        score: 0,
        status: "not_assessed",
        items: [
          {
            id: "lb-001",
            article: "Art. 7",
            requirement: "Document legal basis for all processing activities",
            requirementPt: "Documentar base legal para todas as atividades de tratamento",
            status: "not_assessed",
          },
          {
            id: "lb-002",
            article: "Art. 8",
            requirement: "Obtain valid consent where applicable",
            requirementPt: "Obter consentimento válido quando aplicável",
            status: "not_assessed",
          },
          {
            id: "lb-003",
            article: "Art. 8, § 5º",
            requirement: "Provide easy consent withdrawal mechanism",
            requirementPt: "Fornecer mecanismo fácil de revogação de consentimento",
            status: "not_assessed",
          },
          {
            id: "lb-004",
            article: "Art. 10",
            requirement: "Conduct Legitimate Interest Assessment where applicable",
            requirementPt: "Realizar Avaliação de Interesse Legítimo quando aplicável",
            status: "not_assessed",
          },
        ],
      },
      {
        id: "transparency",
        name: "Transparency & Data Subject Rights",
        namePt: "Transparência e Direitos dos Titulares",
        score: 0,
        status: "not_assessed",
        items: [
          {
            id: "tr-001",
            article: "Art. 9",
            requirement: "Provide clear, complete privacy notice",
            requirementPt: "Fornecer aviso de privacidade claro e completo",
            status: "not_assessed",
          },
          {
            id: "tr-002",
            article: "Art. 18",
            requirement: "Implement all data subject rights",
            requirementPt: "Implementar todos os direitos dos titulares",
            status: "not_assessed",
          },
          {
            id: "tr-003",
            article: "Art. 19",
            requirement: "Respond to requests within 15 days",
            requirementPt: "Responder solicitações em até 15 dias",
            status: "not_assessed",
          },
          {
            id: "tr-004",
            article: "Art. 18, VII",
            requirement: "Inform about data sharing with third parties",
            requirementPt: "Informar sobre compartilhamento com terceiros",
            status: "not_assessed",
          },
        ],
      },
      {
        id: "security",
        name: "Security & Data Protection",
        namePt: "Segurança e Proteção de Dados",
        score: 0,
        status: "not_assessed",
        items: [
          {
            id: "sec-001",
            article: "Art. 46",
            requirement: "Implement appropriate security measures",
            requirementPt: "Implementar medidas de segurança apropriadas",
            status: "not_assessed",
          },
          {
            id: "sec-002",
            article: "Art. 46, § 1º",
            requirement: "Document technical and organizational measures",
            requirementPt: "Documentar medidas técnicas e organizacionais",
            status: "not_assessed",
          },
          {
            id: "sec-003",
            article: "Art. 48",
            requirement: "Implement breach notification procedures",
            requirementPt: "Implementar procedimentos de notificação de incidentes",
            status: "not_assessed",
          },
          {
            id: "sec-004",
            article: "Art. 47",
            requirement: "Ensure processor confidentiality obligations",
            requirementPt: "Garantir obrigações de confidencialidade dos operadores",
            status: "not_assessed",
          },
        ],
      },
      {
        id: "international",
        name: "International Transfers",
        namePt: "Transferências Internacionais",
        score: 0,
        status: "not_assessed",
        items: [
          {
            id: "int-001",
            article: "Art. 33",
            requirement: "Identify all international data transfers",
            requirementPt: "Identificar todas as transferências internacionais",
            status: "not_assessed",
          },
          {
            id: "int-002",
            article: "Art. 33-36",
            requirement: "Document legal basis for each transfer",
            requirementPt: "Documentar base legal para cada transferência",
            status: "not_assessed",
          },
          {
            id: "int-003",
            article: "Art. 35",
            requirement: "Conduct Transfer Impact Assessments",
            requirementPt: "Realizar Avaliações de Impacto de Transferência",
            status: "not_assessed",
          },
        ],
      },
      {
        id: "impact",
        name: "Impact Assessments",
        namePt: "Avaliações de Impacto",
        score: 0,
        status: "not_assessed",
        items: [
          {
            id: "imp-001",
            article: "Art. 38",
            requirement: "Conduct RIPD for high-risk processing",
            requirementPt: "Realizar RIPD para tratamentos de alto risco",
            status: "not_assessed",
          },
          {
            id: "imp-002",
            article: "Art. 10, § 3º",
            requirement: "Conduct Legitimate Interest Assessments",
            requirementPt: "Realizar Avaliações de Interesse Legítimo",
            status: "not_assessed",
          },
          {
            id: "imp-003",
            article: "Art. 38, parágrafo único",
            requirement: "Maintain RIPD documentation",
            requirementPt: "Manter documentação de RIPD",
            status: "not_assessed",
          },
        ],
      },
    ],
    lastAssessmentDate: new Date().toISOString(),
    nextReviewDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    dpoAssigned: false,
    anpdRegistrationStatus: "not_registered",
  };
}

// ============================================================================
// RoPA GENERATION
// ============================================================================

export function generateLGPDRoPA(orgId: string, activities: LGPDProcessingActivity[]): LGPDRoPA {
  return {
    id: `ropa-${orgId}-${Date.now()}`,
    orgId,
    generatedAt: new Date().toISOString(),
    version: "1.0",
    processingActivities: activities,
    totalActivities: activities.length,
    lastUpdated: new Date().toISOString(),
  };
}

// ============================================================================
// LGPD-SPECIFIC DSAR HANDLING
// ============================================================================

export interface LGPDDSARRequest {
  id: string;
  ticketNumber: string;
  type:
    | "confirmacao"
    | "acesso"
    | "correcao"
    | "anonimizacao"
    | "portabilidade"
    | "eliminacao"
    | "informacao_compartilhamento"
    | "informacao_consentimento"
    | "revogacao"
    | "oposicao";
  requesterName: string;
  requesterEmail: string;
  cpf?: string;
  walletAddress?: string;
  description: string;
  status: "recebida" | "em_analise" | "concluida" | "negada";
  receivedAt: string;
  deadline: string;
  responseAt?: string;
  assignedTo?: string;
  notes?: string;
}

export function createLGPDDSAR(request: {
  type: LGPDDSARRequest["type"];
  requesterName: string;
  requesterEmail: string;
  cpf?: string;
  walletAddress?: string;
  description: string;
}): LGPDDSARRequest {
  const now = new Date();
  const deadline = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000); // 15 days

  return {
    id: `lgpd-dsar-${Date.now()}`,
    ticketNumber: `LGPD-${Date.now().toString(36).toUpperCase()}`,
    type: request.type,
    requesterName: request.requesterName,
    requesterEmail: request.requesterEmail,
    cpf: request.cpf,
    walletAddress: request.walletAddress,
    description: request.description,
    status: "recebida",
    receivedAt: now.toISOString(),
    deadline: deadline.toISOString(),
  };
}

// ============================================================================
// SERVICE EXPORTS
// ============================================================================

export const LGPDConnector = {
  // Legal Basis
  getLegalBases: () => LGPD_LEGAL_BASES,
  getLegalBasisByCode: (code: string) => LGPD_LEGAL_BASES.find((lb) => lb.code === code),

  // Data Subject Rights
  getDataSubjectRights: () => LGPD_DATA_SUBJECT_RIGHTS,
  getDataSubjectRightByCode: (code: string) =>
    LGPD_DATA_SUBJECT_RIGHTS.find((r) => r.code === code),

  // Cross-Border Transfers
  getCrossBorderMechanisms: () => LGPD_CROSS_BORDER_MECHANISMS,
  getCrossBorderMechanismByCode: (code: string) =>
    LGPD_CROSS_BORDER_MECHANISMS.find((m) => m.code === code),

  // Communication Templates
  getTemplates: () => LGPD_COMMUNICATION_TEMPLATES,

  // Compliance
  getComplianceChecklist: getLGPDComplianceChecklist,

  // ANPD Reporting
  generateANPDBreachReport,

  // RoPA
  generateRoPA: generateLGPDRoPA,

  // DSAR
  createDSAR: createLGPDDSAR,
};

export default LGPDConnector;
