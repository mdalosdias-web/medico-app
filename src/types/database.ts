export type UserRole = 'medico' | 'paciente' | 'admin'
export interface Profile { id: string; role: UserRole; full_name: string; avatar_url?: string; phone?: string; cpf?: string; crm?: string; specialty?: string; bio?: string; created_at: string; updated_at: string }
export interface Appointment { id: string; doctor_id: string; patient_id: string; scheduled_at: string; duration_minutes: number; status: string; reason?: string; notes?: string; created_at: string; doctor?: Profile; patient?: Profile }
export interface Medication { name: string; dosage: string; frequency: string; duration: string; instructions?: string }
export interface Prescription { id: string; doctor_id: string; patient_id: string; medications: Medication[]; instructions?: string; valid_until?: string; created_at: string; doctor?: Profile; patient?: Profile }
export interface Conversation { id: string; doctor_id: string; patient_id: string; last_message_at: string; created_at: string; doctor?: Profile; patient?: Profile }
export interface Message { id: string; conversation_id: string; sender_id: string; content: string; type: string; read_at?: string; created_at: string; sender?: Profile }