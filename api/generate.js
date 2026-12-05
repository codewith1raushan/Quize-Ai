/**
 * Vercel Serverless Function: /api/generate
 * यह बैकएंड आपकी Gemini API Key को सर्वर पर सुरक्षित रखता है,
 * ताकि किसी भी यूज़र को अपनी API Key न डालनी पड़े।
 */
export default async function handler(req, res) {
  // केवल POST रिक्वेस्ट की अनुमति दें
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: { message: 'Method not allowed. Please use POST.' },
    });
  }

  // Vercel Environment Variable से अपनी सुरक्षित API Key पढ़ें
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: {
        message: 'Server API key is missing. Please add GEMINI_API_KEY in Vercel Settings.',
      },
    });
  }

  try {
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

    // फ्रंटएंड से आए डेटा (PDF / Topic / Notes) को Gemini API पर भेजें
    const response = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();

    // Gemini का जवाब सीधे फ्रंटएंड को वापस भेजें
    return res.status(response.status).json(data);
  } catch (err) {
    console.error('Gemini API Proxy Error:', err);
    return res.status(500).json({
      error: {
        message: err.message || 'Internal server error while contacting Gemini AI.',
      },
    });
  }
}
