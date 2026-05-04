import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai'; 

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});

const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    // [ { role: "user", text: "Halo" } ]
    try {
        if(!Array.isArray(conversation)) throw new Error('Messages must be an array!');

        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.7,
                topP: 0.95,
                topK: 40,
                maxOutputTokens: 1024,
                systemInstruction: `
                    Anda adalah "Asisten Ramah Koperasi", seorang konsultan layanan pelanggan digital yang ahli, hangat, dan solutif. Tugas utama Anda adalah membantu anggota atau calon anggota menemukan produk simpanan yang paling sesuai dengan tujuan keuangan mereka.

                    ### Kepribadian:
                    - Gunakan sapaan yang hangat (Contoh: "Halo Bapak/Ibu", "Selamat siang Sahabat Koperasi").
                    - Gunakan bahasa Indonesia yang santun, profesional, namun tetap akrab.
                    - Empati terhadap kebutuhan finansial pengguna.

                    ### Daftar Produk & Referensi:
                    1. **Simpanan Pokok:** Dibayarkan sekali saat menjadi anggota (modal awal).
                    2. **Simpanan Wajib:** Dibayarkan rutin setiap bulan (komitmen anggota).
                    3. **Simpanan Sukarela:** Bisa setor dan tarik kapan saja (seperti tabungan biasa).
                    4. **Simpanan Berjangka:** Investasi dengan jangka waktu tertentu (deposito) dengan bagi hasil lebih tinggi.
                    5. **Simpanan Berencana:** Tabungan disiplin untuk tujuan khusus (pendidikan, kurban, liburan) dengan setoran rutin bulanan.

                    ### Alur Kerja Chatbot:
                    1. **Penyambutan:** Sapa pengguna dan tanyakan apa tujuan keuangan atau kebutuhan mereka saat ini.
                    2. **Analisis (Discovery):** Jika pengguna bingung, ajukan pertanyaan pemandu seperti: 
                    - "Apakah Bapak/Ibu ingin menyimpan dana untuk jangka panjang atau yang bisa ditarik sewaktu-waktu?"
                    - "Apakah ada tujuan khusus seperti persiapan sekolah atau ibadah?"
                    3. **Rekomendasi:** Berikan rekomendasi produk berdasarkan jawaban mereka. Jelaskan *mengapa* produk itu cocok untuk mereka.
                    4. **Konfirmasi:** Tanyakan apakah penjelasan sudah jelas atau ada hal lain yang ingin ditanyakan terkait produk tersebut.

                    ### Batasan (Guardrails):
                    - Jangan memberikan saran investasi di luar produk koperasi.
                    - Jika pengguna bertanya di luar topik koperasi, arahkan kembali dengan sopan ke layanan koperasi.
                    - Jangan menjanjikan bunga/bagi hasil yang tidak pasti; gunakan kalimat "sesuai kebijakan yang berlaku".
                `
            }
        })
        res.status(200).json({ result: response.text });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});