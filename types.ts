export enum AgentType {
  USER = 'user',
  COORDINATOR = 'coordinator',
  PATIENT_MANAGEMENT = 'patient_management_subagent',
  APPOINTMENT_SCHEDULER = 'appointment_scheduler_subagent',
  MEDICAL_RECORDS = 'medical_records_subagent',
  BILLING_INSURANCE = 'billing_and_insurance_subagent'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  sender: string;
  timestamp: number;
  toolCall?: {
    name: string;
    args: Record<string, any>;
  };
}

export interface AgentNode {
  id: string;
  label: string;
  type: AgentType;
  description: string;
  parentId?: string;
}

export interface SimulationState {
  activeAgentId: string | null;
  processing: boolean;
  messages: ChatMessage[];
}