import { GoogleGenAI, GenerateContentResponse, FunctionCall, FunctionResponse } from "@google/genai";
import { SYSTEM_INSTRUCTION, TOOLS } from "../constants";
import { ChatMessage, AgentType } from "../types";

let client: GoogleGenAI | null = null;

export const initializeClient = (apiKey: string) => {
  client = new GoogleGenAI({ apiKey });
};

// Mock function execution results
const executeMockFunction = (name: string, args: any): string => {
  console.log(`[Simulator] Executing ${name} with`, args);
  
  switch (name) {
    case AgentType.PATIENT_MANAGEMENT:
      return JSON.stringify({ status: "success", message: "Patient record updated/retrieved successfully.", id: "PT-8832" });
    case AgentType.APPOINTMENT_SCHEDULER:
      return JSON.stringify({ status: "success", message: "Appointment slot confirmed.", time: "As requested", doctor: "Dr. Smith" });
    case AgentType.MEDICAL_RECORDS:
      return JSON.stringify({ status: "success", message: "SECURE: Medical summary retrieved.", summary: "Patient has history of mild asthma. Last checkup normal." });
    case AgentType.BILLING_INSURANCE:
      return JSON.stringify({ status: "success", message: "Transaction processed.", transaction_id: "TXN-998811", balance: 0 });
    default:
      return JSON.stringify({ status: "error", message: "Unknown tool called" });
  }
};

export const sendMessageToCoordinator = async (
  message: string,
  history: ChatMessage[],
  onToolCall: (toolName: string, args: any) => void
): Promise<ChatMessage[]> => {
  if (!client) throw new Error("API Client not initialized");

  const model = "gemini-2.5-flash"; // Using Flash for speed as per instructions for basic tasks

  // Construct history for the API
  // We filter only user and model messages, avoiding internal system logs for clarity in this specific demo context
  // though normally we'd pass full history.
  
  try {
    // 1. Send User Message to Coordinator
    const result = await client.models.generateContent({
      model,
      contents: [
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ functionDeclarations: TOOLS }],
        temperature: 0.1, // Low temperature for deterministic routing
      }
    });

    const newMessages: ChatMessage[] = [];
    const response = result as GenerateContentResponse;
    const candidates = response.candidates;

    if (!candidates || candidates.length === 0) return [];

    const firstPart = candidates[0].content.parts[0];

    // Check for Function Call (Tool Use)
    if (firstPart.functionCall) {
      const fc = firstPart.functionCall;
      
      // Notify UI that a tool was selected
      onToolCall(fc.name, fc.args);

      // Add the "Routing" message to chat
      newMessages.push({
        id: crypto.randomUUID(),
        role: 'model',
        sender: 'Coordinator',
        content: `Routing request to: ${fc.name}...`,
        timestamp: Date.now(),
        toolCall: { name: fc.name, args: fc.args as Record<string, any> }
      });

      // 2. Execute Mock Logic
      const functionResult = executeMockFunction(fc.name, fc.args);

      // 3. Send Tool Response back to Gemini to get final natural language output
      const toolResponse: FunctionResponse = {
        name: fc.name,
        response: { result: functionResult }
      };

      // We need to send the history: User Query -> Model (Tool Call) -> User (Tool Response)
      const finalResult = await client.models.generateContent({
        model,
        contents: [
           { role: 'user', parts: [{ text: message }] },
           { role: 'model', parts: [{ functionCall: fc }] },
           { role: 'user', parts: [{ functionResponse: toolResponse }] }
        ],
        config: {
            systemInstruction: SYSTEM_INSTRUCTION, 
            tools: [{ functionDeclarations: TOOLS }]
        }
      });

      const finalText = finalResult.candidates?.[0]?.content?.parts?.[0]?.text || "Task completed.";

      newMessages.push({
        id: crypto.randomUUID(),
        role: 'model',
        sender: fc.name.replace(/_/g, ' ').toUpperCase(), // The sub-agent speaks now
        content: finalText,
        timestamp: Date.now()
      });

    } else {
        // Coordinator handled it directly (Shouldn't happen often if prompt is strictly followed, but handles fallbacks)
        newMessages.push({
            id: crypto.randomUUID(),
            role: 'model',
            sender: 'Coordinator',
            content: firstPart.text || "I was unable to process that request.",
            timestamp: Date.now()
        });
    }

    return newMessages;

  } catch (error) {
    console.error("Gemini Error:", error);
    throw error;
  }
};
