import "dotenv/config";
import crypto from "crypto";
import express, { NextFunction, Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

type UserRole = "student" | "admin";

interface SessionUser {
  username: string;
  displayName: string;
  role: UserRole;
}

interface AuthenticatedRequest extends Request {
  authUser?: SessionUser;
}

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;

interface StoredProfile extends SessionUser {
  isDefault: boolean;
}

const DEFAULT_ADMIN_NAME = (process.env.ADMIN_USERNAME || "Thao").trim() || "Thao";
const DEFAULT_STUDENT_NAME = (process.env.STUDENT_USERNAME || "Khoai").trim() || "Khoai";

const userProfiles = new Map<string, StoredProfile>([
  [
    DEFAULT_ADMIN_NAME.toLowerCase(),
    {
      username: DEFAULT_ADMIN_NAME.toLowerCase(),
      displayName: DEFAULT_ADMIN_NAME,
      role: "admin",
      isDefault: true,
    },
  ],
  [
    DEFAULT_STUDENT_NAME.toLowerCase(),
    {
      username: DEFAULT_STUDENT_NAME.toLowerCase(),
      displayName: DEFAULT_STUDENT_NAME,
      role: "student",
      isDefault: true,
    },
  ],
]);

function normalizeProfileKey(rawName: string): string {
  return rawName.trim().replace(/\s+/g, " ").toLowerCase();
}

function sanitizeDisplayName(rawName: unknown): string | null {
  if (typeof rawName !== "string") return null;
  const cleaned = rawName.replace(/[\u0000-\u001F\u007F]/g, "").trim().replace(/\s+/g, " ");
  if (cleaned.length < 1 || cleaned.length > 40) return null;
  return cleaned;
}

function listProfiles(): StoredProfile[] {
  return Array.from(userProfiles.values());
}

function signSessionToken(user: SessionUser): string {
  const payload = Buffer.from(
    JSON.stringify({
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      exp: Date.now() + TOKEN_TTL_MS,
    }),
    "utf8"
  ).toString("base64url");
  const signature = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

function verifySessionToken(token: string): SessionUser | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payloadB64)
    .digest();
  let actualSig: Buffer;
  try {
    actualSig = Buffer.from(sigB64, "base64url");
  } catch {
    return null;
  }
  if (expectedSig.length !== actualSig.length || !crypto.timingSafeEqual(expectedSig, actualSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      username?: string;
      displayName?: string;
      role?: UserRole;
      exp?: number;
    };
    if (
      !parsed ||
      typeof parsed.username !== "string" ||
      typeof parsed.displayName !== "string" ||
      (parsed.role !== "admin" && parsed.role !== "student") ||
      typeof parsed.exp !== "number" ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return {
      username: parsed.username,
      displayName: parsed.displayName,
      role: parsed.role,
    };
  } catch {
    return null;
  }
}

function extractBearerUser(req: Request): SessionUser | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) return null;
  return verifySessionToken(token);
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const user = extractBearerUser(req);
  if (!user) {
    return res.status(401).json({ error: "Vui lòng đăng nhập để tiếp tục." });
  }
  req.authUser = user;
  return next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const user = extractBearerUser(req);
  if (!user) {
    return res.status(401).json({ error: "Vui lòng đăng nhập để tiếp tục." });
  }
  if (user.role !== "admin") {
    return res.status(403).json({ error: "Tài khoản này không có quyền quản trị." });
  }
  req.authUser = user;
  return next();
}

const SUBJECT_NAMES: Record<string, string> = {
  math: "Toán Violympic lớp 1",
  vietnamese: "Tiếng Việt Violympic lớp 1",
  english: "Tiếng Anh thiếu nhi lớp 1 (từ vựng cơ bản, màu sắc, con vật, số đếm, giao tiếp chào hỏi)",
};

const ttsAudioCache = new Map<string, string>();
const MAX_TTS_CACHE = 300;
let ttsQuotaCooldownUntil = 0;

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY chưa được cấu hình trong Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Audio transcription and TTS require v1beta (SDK 3.0+ defaults to v1).
const audioAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

function getAudioClient() {
  if (audioAi) return audioAi;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY chưa được cấu hình trong Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function isQuotaExceededError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const errObj = error as { status?: number; code?: number; message?: string };
  if (errObj.status === 429 || errObj.code === 429) return true;
  const msg = typeof errObj.message === "string" ? errObj.message : String(error);
  return msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("quota");
}

function parseRetryDelayMs(error: unknown): number {
  const msg = error instanceof Error ? error.message : String(error);
  const match = msg.match(/"retryDelay"\s*:\s*"(\d+)s"/);
  if (match && match[1]) {
    const seconds = Number(match[1]);
    if (Number.isFinite(seconds) && seconds > 0) {
      return Math.min(seconds * 1000, 12 * 60 * 60 * 1000);
    }
  }
  return 15 * 60 * 1000;
}

function ensurePlayableAudioDataUrl(base64Audio: string, rawMimeType?: string): string {
  const mime = (rawMimeType || "audio/wav").trim();
  const lower = mime.toLowerCase();
  if (
    lower.includes("mpeg") ||
    lower.includes("mp3") ||
    lower.includes("ogg") ||
    lower.includes("webm") ||
    lower.includes("aac") ||
    lower.includes("mp4")
  ) {
    return `data:${mime};base64,${base64Audio}`;
  }

  const audioBytes = Buffer.from(base64Audio, "base64");
  const hasRiffHeader =
    audioBytes.length >= 12 &&
    audioBytes.toString("ascii", 0, 4) === "RIFF" &&
    audioBytes.toString("ascii", 8, 12) === "WAVE";

  if (hasRiffHeader) {
    return `data:audio/wav;base64,${base64Audio}`;
  }

  // Raw PCM (e.g. audio/l16 or audio/pcm): wrap in a standard 44-byte WAV header
  const rateMatch = lower.match(/rate=(\d+)/);
  const sampleRate = rateMatch && Number(rateMatch[1]) > 0 ? Number(rateMatch[1]) : 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + audioBytes.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(audioBytes.length, 40);

  const wavBuffer = Buffer.concat([header, audioBytes]);
  return `data:audio/wav;base64,${wavBuffer.toString("base64")}`;
}

async function startServer() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "12mb" }));

  app.get("/api/auth/profiles", (_req, res) => {
    return res.json({
      profiles: listProfiles(),
      ttsEnabled: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.post("/api/auth/register", (req, res) => {
    const { displayName, role } = req.body ?? {};
    const cleanName = sanitizeDisplayName(displayName);
    if (!cleanName) {
      return res.status(400).json({ error: "Tên người dùng phải từ 1 đến 40 ký tự." });
    }
    if (role !== "admin" && role !== "student") {
      return res.status(400).json({ error: "Vui lòng chọn vai trò Phụ huynh hoặc Học sinh." });
    }

    const key = normalizeProfileKey(cleanName);
    if (userProfiles.has(key)) {
      return res.status(409).json({
        error: `Tên "${cleanName}" đã tồn tại. Vui lòng chọn tên khác hoặc đăng nhập bằng tên này.`,
      });
    }

    const created: StoredProfile = {
      username: key,
      displayName: cleanName,
      role,
      isDefault: false,
    };
    userProfiles.set(key, created);
    const sessionUser: SessionUser = {
      username: created.username,
      displayName: created.displayName,
      role: created.role,
    };
    const token = signSessionToken(sessionUser);
    return res.status(201).json({ token, user: sessionUser, profiles: listProfiles() });
  });

  app.post("/api/auth/login", (req, res) => {
    const { username, role } = req.body ?? {};
    const cleanName = sanitizeDisplayName(username);
    if (!cleanName) {
      return res.status(400).json({ error: "Vui lòng nhập tên người dùng hợp lệ." });
    }

    const key = normalizeProfileKey(cleanName);
    let profile = userProfiles.get(key);

    if (!profile) {
      if (role === "admin" || role === "student") {
        profile = {
          username: key,
          displayName: cleanName,
          role,
          isDefault: false,
        };
        userProfiles.set(key, profile);
      } else {
        return res.status(404).json({
          error: `Chưa có người dùng tên "${cleanName}". Hãy chọn vai trò để tạo mới nhé.`,
          notFound: true,
        });
      }
    }

    const sessionUser: SessionUser = {
      username: profile.username,
      displayName: profile.displayName,
      role: profile.role,
    };
    const token = signSessionToken(sessionUser);
    return res.json({ token, user: sessionUser, profiles: listProfiles() });
  });

  app.delete("/api/auth/profiles/:username", (req, res) => {
    const rawParam = typeof req.params.username === "string" ? req.params.username : "";
    const key = normalizeProfileKey(rawParam);
    const existing = userProfiles.get(key);
    if (!existing) {
      return res.status(404).json({ error: "Không tìm thấy người dùng." });
    }
    if (existing.isDefault) {
      return res.status(400).json({ error: "Không thể xóa tài khoản mặc định." });
    }
    userProfiles.delete(key);
    return res.json({ profiles: listProfiles() });
  });

  app.get("/api/auth/me", requireAuth, (req: AuthenticatedRequest, res) => {
    return res.json({ user: req.authUser });
  });

  app.post("/api/tts", requireAuth, async (req, res) => {
    try {
      const { text, lang } = req.body ?? {};
      const cleanText = typeof text === "string" ? text.trim().slice(0, 500) : "";
      const cleanLang: "vi" | "en" = lang === "en" ? "en" : "vi";

      if (!cleanText) {
        return res.status(400).json({ error: "Thiếu nội dung văn bản cần đọc." });
      }

      const cacheKey = `${cleanLang}:${cleanText}`;
      const cached = ttsAudioCache.get(cacheKey);
      if (cached) {
        return res.json({ audioDataUrl: cached });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: "Giọng đọc Gemini TTS chưa được cấu hình trên máy chủ.",
          ttsUnavailable: true,
        });
      }

      if (Date.now() < ttsQuotaCooldownUntil) {
        return res.status(429).json({
          error: "Đã tạm hết lượt đọc Gemini TTS trong ngày. Đang dùng giọng đọc trên thiết bị.",
          quotaExceeded: true,
        });
      }

      const style =
        cleanLang === "en"
          ? "Clear, warm, slow-paced elementary school English teacher speaking to 6-year-old students"
          : "Giọng cô giáo tiểu học Việt Nam nhẹ nhàng, phát âm tiếng Việt chuẩn, rõ ràng, chậm rãi cho học sinh lớp 1";

      const client = getAudioClient();
      const interaction = await client.interactions.create({
        model: "gemini-3.8-flash-lite-tts",
        input: [
          {
            type: "text",
            text: cleanText,
            annotations: [
              {
                type: "speech_metadata",
                style,
              },
            ],
          },
        ],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [
            {
              language: cleanLang === "en" ? "en-US" : "vi-VN",
              voice: "Kore",
            },
          ],
        },
        store: false,
      });

      const base64Audio = interaction.output_audio?.data;
      if (!base64Audio) {
        return res.status(502).json({ error: "Không tạo được âm thanh từ Gemini TTS." });
      }

      const audioDataUrl = ensurePlayableAudioDataUrl(
        base64Audio,
        interaction.output_audio?.mime_type
      );
      if (ttsAudioCache.size >= MAX_TTS_CACHE) {
        const firstKey = ttsAudioCache.keys().next().value;
        if (firstKey) ttsAudioCache.delete(firstKey);
      }
      ttsAudioCache.set(cacheKey, audioDataUrl);

      return res.json({ audioDataUrl });
    } catch (error) {
      if (isQuotaExceededError(error)) {
        const delayMs = parseRetryDelayMs(error);
        const wasAlreadyCoolingDown = Date.now() < ttsQuotaCooldownUntil;
        ttsQuotaCooldownUntil = Date.now() + delayMs;
        if (!wasAlreadyCoolingDown) {
          console.warn(
            `Gemini TTS free-tier daily quota reached; switching clients to device speech fallback for ${Math.round(
              delayMs / 60000
            )} minutes.`
          );
        }
        return res.status(429).json({
          error: "Đã tạm hết lượt đọc Gemini TTS miễn phí trong ngày.",
          quotaExceeded: true,
        });
      }
      console.error("Error generating TTS audio:", error);
      const message =
        error instanceof Error ? error.message : "Không thể tạo âm thanh lúc này.";
      return res.status(500).json({ error: message });
    }
  });

  app.post("/api/generate-question", requireAdmin, async (req, res) => {
    try {
      const { subject, promptTopic, imageBase64, imageMimeType } = req.body ?? {};

      if (typeof subject !== "string" || !SUBJECT_NAMES[subject]) {
        return res.status(400).json({ error: "Môn học không hợp lệ." });
      }

      const cleanTopic = typeof promptTopic === "string" ? promptTopic.trim().slice(0, 500) : "";
      const hasImage =
        typeof imageBase64 === "string" &&
        imageBase64.length > 0 &&
        typeof imageMimeType === "string" &&
        imageMimeType.startsWith("image/");

      const subjectName = SUBJECT_NAMES[subject];

      let instructionText = `Bạn là giáo viên tiểu học giỏi chuyên ra đề thi Violympic cho học sinh lớp 1 tại Việt Nam.
Môn học hiện tại: ${subjectName}.
`;

      if (hasImage) {
        instructionText += `Hãy quan sát hình ảnh đề bài được gửi kèm, sao chép chính xác nội dung câu hỏi từ ảnh (nếu ảnh chỉ có câu hỏi tự luận hoặc thiếu đáp án thì hãy tự tạo đủ 4 đáp án trắc nghiệm A, B, C, D phù hợp với trình độ lớp 1). Nếu có hình minh họa đơn giản, hãy chuyển thành chuỗi emoji sinh động trong trường "visual".\n`;
        if (cleanTopic) {
          instructionText += `Ghi chú thêm của phụ huynh: ${cleanTopic}\n`;
        }
      } else {
        instructionText += `Hãy tạo 1 câu hỏi trắc nghiệm Violympic lớp 1 thật hay, sáng tạo và phù hợp độ tuổi 6-7 tuổi.
Chủ đề mong muốn: ${cleanTopic || "Ngẫu nhiên theo chương trình Violympic lớp 1"}.\n`;
      }

      instructionText += `Lưu ý:
- Nếu chủ đề liên quan đến "nghe" (ví dụ: câu hỏi nghe tiếng Anh hoặc tiếng Việt), hãy điền thêm trường "audioText" (nội dung sẽ được đọc thành tiếng cho bé nghe) và "audioLang" ("en" hoặc "vi"). Nếu là câu hỏi đọc thông thường thì để "audioText" là chuỗi rỗng "".
- "options" phải có đúng 4 đáp án khác nhau, ngắn gọn, rõ ràng cho bé lớp 1.
- "answer" phải là số nguyên 0, 1, 2 hoặc 3 tương ứng vị trí đáp án đúng trong "options".
- "explanation" là lời giải thích thân thiện, dễ hiểu cho bé lớp 1 và phụ huynh.`;

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
        { text: instructionText },
      ];

      if (hasImage) {
        parts.push({
          inlineData: {
            mimeType: imageMimeType,
            data: imageBase64,
          },
        });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: { parts },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              q: {
                type: Type.STRING,
                description: "Nội dung câu hỏi rõ ràng, dễ hiểu cho học sinh lớp 1",
              },
              visual: {
                type: Type.STRING,
                description: "Chuỗi emoji minh họa trực quan hoặc chuỗi rỗng nếu không cần",
              },
              audioText: {
                type: Type.STRING,
                description: "Nội dung đọc thành tiếng nếu là câu hỏi nghe, hoặc chuỗi rỗng",
              },
              audioLang: {
                type: Type.STRING,
                description: "Ngôn ngữ đọc: 'vi' hoặc 'en'",
              },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Danh sách đúng 4 đáp án A, B, C, D",
              },
              answer: {
                type: Type.INTEGER,
                description: "Chỉ số đáp án đúng từ 0 đến 3",
              },
              explanation: {
                type: Type.STRING,
                description: "Lời giải thích ngắn gọn, thân thiện cho bé",
              },
            },
            required: ["q", "visual", "audioText", "audioLang", "options", "answer", "explanation"],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        return res.status(502).json({ error: "Không nhận được phản hồi từ Gemini." });
      }

      const parsed = JSON.parse(rawText);
      const options = Array.isArray(parsed.options)
        ? parsed.options.slice(0, 4).map((opt: unknown) => String(opt ?? "").trim())
        : [];
      while (options.length < 4) {
        options.push(`Đáp án ${options.length + 1}`);
      }

      const answerIndex = Number(parsed.answer);
      const safeAnswer = Number.isInteger(answerIndex) && answerIndex >= 0 && answerIndex <= 3 ? answerIndex : 0;
      const cleanAudioText = String(parsed.audioText ?? "").trim();
      const cleanAudioLang = parsed.audioLang === "en" ? "en" : "vi";

      return res.json({
        q: String(parsed.q ?? "").trim(),
        visual: String(parsed.visual ?? "").trim(),
        audioText: cleanAudioText,
        audioLang: cleanAudioLang,
        options,
        answer: safeAnswer,
        explanation: String(parsed.explanation ?? "Hãy tính toán và quan sát thật kỹ nhé bé!").trim(),
      });
    } catch (error) {
      console.error("Error generating question with Gemini:", error);
      const message =
        error instanceof Error ? error.message : "Không thể tạo câu hỏi lúc này. Vui lòng thử lại.";
      return res.status(500).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
