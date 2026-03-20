import { GoogleGenAI, Type } from "@google/genai";
import { Card, Level } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateCards(level: Level, count: number = 10): Promise<Card[]> {
  const prompt = `Gere ${count} cartas para o "Jogo do Óbvio" (Foco: Informação Explícita) para alunos do 5º ano.
  Nível: ${level}.
  Temática: Gêneros textuais e Cultura de Salvador, Bahia.
  Estilo de Escrita: Amigável, educativo e lúdico.

  Cada carta deve ter:
  1. Um pequeno texto (2-4 frases) de um gênero textual específico (ex: um trecho de notícia, um convite, uma receita, uma estrofe de cordel).
  2. Uma pergunta cuja resposta esteja EXPLICITAMENTE escrita no texto.
  3. A resposta curta e direta.

  Exemplo:
  Texto: "O Elevador Lacerda liga a Praça Cairu, na Cidade Baixa, à Praça Tomé de Sousa, na Cidade Alta. Ele foi inaugurado em 1873."
  Pergunta: "Em que ano o Elevador Lacerda foi inaugurado?"
  Resposta: "1873".

  Retorne um array JSON de objetos com: id (string), level ("${level}"), genre (gênero do texto), text (o texto de apoio), question (a pergunta), answer (a resposta).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              level: { type: Type.STRING },
              genre: { type: Type.STRING },
              text: { type: Type.STRING },
              question: { type: Type.STRING },
              answer: { type: Type.STRING },
            },
            required: ["id", "level", "genre", "text", "question", "answer"],
          },
        },
      },
    });

    const text = response.text;
    return JSON.parse(text);
  } catch (error) {
    console.error("Erro ao gerar cartas:", error);
    return [];
  }
}
