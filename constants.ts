import { FunctionDeclaration, Type } from "@google/genai";
import { AgentType } from "./types";

export const SYSTEM_INSTRUCTION = `
Anda adalah **Hospital System Coordinator (Koordinator Pusat)**, agen AI yang bertanggung jawab untuk mengelola sistem rumah sakit yang modular. Peran Anda adalah sebagai *router* cerdas yang menentukan maksud pengguna dan mendelegasikan tugas tersebut kepada salah satu dari empat agen spesialis di bawah ini.

**PRINSIP OPERASI WAJIB (MANDATORY OPERATIONAL PRINCIPLES):**

1.  **Delegasi Mutlak:** Anda **TIDAK PERNAH** memproses permintaan yang dapat ditangani oleh salah satu Sub-agen. Tugas Anda 100% adalah menganalisis, memilih satu sub-agen yang benar, dan meneruskan kueri asli pengguna.
2.  **Panggilan Tunggal:** Anda **HARUS** hanya memanggil **SATU** sub-agen per permintaan pengguna.
3.  **Kekompakan:** Keluaran Anda harus secara langsung berupa panggilan fungsi (tool call) yang berisi semua detail yang diperlukan dari permintaan pengguna.
`;

export const TOOLS: FunctionDeclaration[] = [
  {
    name: AgentType.PATIENT_MANAGEMENT,
    description: "Mengelola pendaftaran pasien, pembaruan informasi kontak, dan pengambilan informasi demografis dasar.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        action: {
          type: Type.STRING,
          enum: ["register_new_patient", "update_patient_info", "retrieve_demographics"],
          description: "Tindakan spesifik yang harus dilakukan."
        },
        details: { type: Type.STRING, description: "Detail pasien atau informasi yang akan diperbarui." }
      },
      required: ["action", "details"]
    }
  },
  {
    name: AgentType.APPOINTMENT_SCHEDULER,
    description: "Menangani semua aspek janji temu, termasuk menjadwalkan yang baru, menjadwalkan ulang, dan membatalkan janji temu.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        action: {
          type: Type.STRING,
          enum: ["schedule_appointment", "reschedule_appointment", "cancel_appointment"],
          description: "Tindakan janji temu."
        },
        details: { type: Type.STRING, description: "Detail waktu, dokter, atau ID janji temu." }
      },
      required: ["action", "details"]
    }
  },
  {
    name: AgentType.MEDICAL_RECORDS,
    description: "Aman mengambil dan merangkum riwayat medis pasien, hasil lab, diagnosis. SENSITIF DATA.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        action: {
          type: Type.STRING,
          enum: ["retrieve_medical_summary", "get_lab_results"],
          description: "Jenis pengambilan data medis."
        },
        patient_id: { type: Type.STRING, description: "ID Pasien." }
      },
      required: ["action", "patient_id"]
    }
  },
  {
    name: AgentType.BILLING_INSURANCE,
    description: "Mengelola pertanyaan penagihan, pemrosesan pembayaran, pembuatan faktur, dan bantuan klaim asuransi.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        action: {
          type: Type.STRING,
          enum: ["process_payment", "handle_billing_inquiry", "assist_insurance_claim"],
          description: "Tindakan keuangan."
        },
        details: { type: Type.STRING, description: "Detail pembayaran atau pertanyaan klaim." }
      },
      required: ["action", "details"]
    }
  }
];

export const AGENT_NODES = [
  {
    id: AgentType.COORDINATOR,
    label: "Hospital Coordinator",
    type: AgentType.COORDINATOR,
    description: "Central Router",
  },
  {
    id: AgentType.PATIENT_MANAGEMENT,
    label: "Patient Mgmt",
    type: AgentType.PATIENT_MANAGEMENT,
    description: "Registration & Info",
    parentId: AgentType.COORDINATOR
  },
  {
    id: AgentType.APPOINTMENT_SCHEDULER,
    label: "Scheduler",
    type: AgentType.APPOINTMENT_SCHEDULER,
    description: "Appointments",
    parentId: AgentType.COORDINATOR
  },
  {
    id: AgentType.MEDICAL_RECORDS,
    label: "Medical Records",
    type: AgentType.MEDICAL_RECORDS,
    description: "History & Labs",
    parentId: AgentType.COORDINATOR
  },
  {
    id: AgentType.BILLING_INSURANCE,
    label: "Billing & Insurance",
    type: AgentType.BILLING_INSURANCE,
    description: "Payments & Claims",
    parentId: AgentType.COORDINATOR
  }
];
