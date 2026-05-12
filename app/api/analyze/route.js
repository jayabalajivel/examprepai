import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { YoutubeTranscript } from 'youtube-transcript';

export async function POST(req) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_api_key_here') {
      return NextResponse.json(
        { error: 'API Key is missing. Please save your actual Gemini API Key in the .env.local file and RESTART the server (npm run dev).' },
        { status: 400 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const contentType = req.headers.get('content-type') || '';
    let type, content, summarySize, file;

    // Handle FormData (File Uploads) vs JSON
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      type = formData.get('type');
      summarySize = formData.get('summarySize');
      file = formData.get('file');
    } else {
      const body = await req.json();
      type = body.type;
      content = body.content;
      summarySize = body.summarySize;
    }

    if (!type) {
      return NextResponse.json({ error: 'Input type is required' }, { status: 400 });
    }

    let parts = [];
    let sourceText = '';

    // Extract Text based on Input Type
    if (type === 'video') {
      try {
        const transcript = await YoutubeTranscript.fetchTranscript(content);
        sourceText = transcript.map(t => t.text).join(' ');
      } catch (err) {
        return NextResponse.json({ error: 'Could not fetch YouTube transcript. Make sure the video has closed captions available.' }, { status: 400 });
      }
    } else if (type === 'text') {
      sourceText = content;
    } else if (type === 'file' && file) {
      try {
        const buffer = Buffer.from(await file.arrayBuffer());
        if (file.name.toLowerCase().endsWith('.pdf')) {
          parts.push({
            inlineData: {
              data: buffer.toString('base64'),
              mimeType: 'application/pdf'
            }
          });
        } else {
          sourceText = buffer.toString('utf-8');
        }
      } catch (err) {
         return NextResponse.json({ error: 'Failed to parse the uploaded file.' }, { status: 400 });
      }
    } else {
      return NextResponse.json({ error: 'Invalid input data provided.' }, { status: 400 });
    }

    if (parts.length === 0 && (!sourceText || sourceText.trim().length === 0)) {
      return NextResponse.json({ error: 'No text could be extracted from the input source.' }, { status: 400 });
    }

    // REAL AI MODE
    const limitedText = sourceText ? sourceText.substring(0, 30000) : '';

    const sizeInstruction = {
      '2 mark': 'Provide a concise, focused answer summarizing the core concepts. Ideal for a 2 mark question.',
      '5 mark': 'Provide a detailed, well-structured answer with essential definitions and explanations. Ideal for a 5 mark question.',
      '16 mark': 'Provide a comprehensive, highly detailed essay extracting all crucial lines, definitions, and mechanisms. Ideal for a 16 mark question.'
    }[summarySize] || 'Provide a detailed exam answer.';

    const promptText = `
You are an expert, professional educational AI assistant.
Your goal is to help a student prepare for an exam based ONLY on the provided text.
Analyze the following educational text and extract the most important lines, concepts, and definitions.

Output strictly valid JSON with no markdown formatting. Do not wrap in \`\`\`json. The JSON must have this exact structure:
{
  "topic": "A short title of the main subject",
  "examAnswer": [
    "A detailed paragraph containing actual important lines and explanations from the text.",
    "Another detailed paragraph continuing the comprehensive answer."
  ],
  "keyDefinitions": [
    { "term": "Important Term", "definition": "Clear definition based on the text" }
  ],
  "pictorialData": {
    "topic": "Main Subject",
    "subtopics": ["sub1", "sub2", "sub3", "sub4"],
    "keywordFrequencies": [
      { "keyword": "Actual Word 1", "frequency": 12 },
      { "keyword": "Actual Word 2", "frequency": 8 },
      { "keyword": "Actual Word 3", "frequency": 5 }
    ],
    "unsplashQuery": "A vivid, highly concrete visual subject representing the topic (e.g., 'green plant leaves in sunlight', 'beating human heart'). Do NOT use abstract terms."
  },
  "references": [
    {
      "bookTitle": "Name of a relevant standard textbook",
      "chapter": "Relevant chapter",
      "link": "https://scholar.google.com/scholar?q=Topic"
    }
  ]
}

Instructions for Exam Answer: ${sizeInstruction} Make sure to extract the actual substance and "important lines" so the student can learn directly from this output. Do NOT repeat the exact same paragraph multiple times. Make each paragraph distinct and valuable.
Ensure the keywordFrequencies array contains the top 5 to 7 most important keywords from the text, and count their actual number of occurrences in the text for the frequency score.

${limitedText ? `Source Text:\n${limitedText}` : `Analyze the provided PDF document.`}
`;
    parts.unshift(promptText);

    const modelsToTry = [
      "gemini-2.5-flash",
      "gemini-2.0-flash",
      "gemini-flash-latest",
      "gemini-1.5-flash"
    ];

    let responseText = null;
    let lastError = null;

    for (const modelName of modelsToTry) {
      try {
        console.log(`Attempting analysis with model: ${modelName}`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(parts);
        responseText = result.response.text();
        console.log(`Success with ${modelName}`);
        break; // Exit loop on success
      } catch (err) {
        console.error(`Model ${modelName} failed:`, err.message);
        lastError = err;
        // If it's a 404 (doesn't exist) or 503 (overloaded) or 429 (quota), try the next one.
        if (err.message.includes('503') || err.message.includes('404') || err.message.includes('429')) {
          continue;
        } else {
          // Break on unexpected errors like invalid API key (400)
          break;
        }
      }
    }

    if (!responseText) {
      throw lastError || new Error("All fallback models failed to generate content.");
    }
    
    // Clean up potential markdown blocks from Gemini response
    const cleanJsonString = responseText.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim();
    const parsedData = JSON.parse(cleanJsonString);

    if (parsedData.summary && !parsedData.examAnswer) {
      parsedData.examAnswer = parsedData.summary;
    }
    if (parsedData.keywords && !parsedData.keyDefinitions) {
      parsedData.keyDefinitions = parsedData.keywords.map(k => ({ term: k, definition: "Crucial exam keyword" }));
    }

    // Fetch AI Image Server-Side to guarantee delivery and avoid client timeouts
    let base64Image = null;
    if (parsedData.pictorialData && parsedData.pictorialData.unsplashQuery) {
      try {
        const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(parsedData.pictorialData.unsplashQuery + ', flat design vector illustration, clean, professional, colorful, educational')}?width=800&height=400&nologo=true`;
        console.log("Fetching image server-side...");
        
        const imageRes = await fetch(imageUrl, { signal: AbortSignal.timeout(15000) });
        if (imageRes.ok) {
          const arrayBuffer = await imageRes.arrayBuffer();
          base64Image = `data:image/jpeg;base64,${Buffer.from(arrayBuffer).toString('base64')}`;
        } else {
          console.error("Pollinations returned status:", imageRes.status);
        }
      } catch (err) {
        console.error("Server-side image fetch failed:", err.message);
      }
    }
    
    if (parsedData.pictorialData) {
      parsedData.pictorialData.base64Image = base64Image;
    }

    return NextResponse.json(parsedData);

  } catch (error) {
    console.error('API Error:', error);
    // Determine if it is a Google API auth error
    if (error.message?.includes('API key not valid')) {
      return NextResponse.json({ error: 'Your Gemini API Key is invalid. Please check .env.local.' }, { status: 401 });
    }
    return NextResponse.json({ error: 'An error occurred during AI analysis: ' + error.message }, { status: 500 });
  }
}
