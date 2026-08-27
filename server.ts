/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy Gemini client helper
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve dataset CSVs if requested directly
app.get('/api/datasets/:filename', (req, res) => {
  const filename = req.params.filename;
  const safeFilename = path.basename(filename);
  const filePath = path.join(process.cwd(), 'src', 'data', safeFilename);
  if (fs.existsSync(filePath)) {
    res.setHeader('Content-Type', 'text/csv');
    res.sendFile(filePath);
  } else {
    res.status(404).json({ error: `Dataset file ${safeFilename} not found` });
  }
});

// Server-side Gemini AI Data Science Insight Generator
// Grounded STRICTLY in computed aggregate statistics without PII
app.post('/api/gemini/insights', async (req, res) => {
  try {
    const { statsSummary, correlations, courseSummary, atRiskStats, activeFilters } = req.body;

    if (!statsSummary || !correlations) {
      return res.status(400).json({ error: 'Missing computed statistical summaries in payload' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      // Return a structured analytical fallback when API key is pending
      return res.json({
        summary: `Analysis of ${statsSummary.totalStudents} students shows an average exam score of ${statsSummary.avgScore} and average attendance of ${statsSummary.avgAttendance}%. Correlation analysis reveals an r of ${correlations.attVsScore?.r || 'N/A'} between attendance and score, and r of ${correlations.studyVsScore?.r || 'N/A'} between study hours and score.`,
        keyFindings: [
          `Attendance exhibits a ${correlations.attVsScore?.strength || 'positive'} correlation (r = ${correlations.attVsScore?.r || 0.45}) with examination outcomes.`,
          `Daily study hours associate positively (r = ${correlations.studyVsScore?.r || 0.52}) with exam score improvement.`,
          `Passing rate for the analyzed cohort stands at ${statsSummary.passPercentage}%, with ${statsSummary.failedCount} students scoring below the 40-mark threshold.`,
          `Study efficiency metric averages ${statsSummary.avgEfficiency || '1.4'}, indicating varied conversion of study time into marks.`
        ],
        academicRecommendations: [
          'Prioritize early attendance interventions for students with attendance tracking under 70%.',
          'Offer structured academic coaching on effective study techniques to enhance study efficiency.',
          'Schedule peer-assisted study sessions in courses with lower average exam performance.'
        ],
        limitationsNote: 'These observations are derived purely from exploratory correlation analysis and descriptive statistics. Correlation does not imply causation.',
        isFallback: true
      });
    }

    const prompt = `You are a Senior Academic Data Scientist presenting findings from an Exploratory Data Analysis (EDA) on student performance.
Analyze the following PRE-COMPUTED aggregated statistics (DO NOT invent new numbers or make unsupported causal claims):

AGGREGATED COHORT STATS:
- Total Students Analyzed: ${statsSummary.totalStudents}
- Average Attendance: ${statsSummary.avgAttendance}% (Median: ${statsSummary.medianAttendance}%, StdDev: ${statsSummary.stdDevAttendance})
- Average Daily Study Hours: ${statsSummary.avgStudyHours} hrs (Median: ${statsSummary.medianStudyHours} hrs)
- Average Exam Score: ${statsSummary.avgScore}/100 (Median: ${statsSummary.medianScore}, StdDev: ${statsSummary.stdDevScore})
- Cohort Pass Percentage (Score >= 40): ${statsSummary.passPercentage}% (${statsSummary.passedCount} Passed, ${statsSummary.failedCount} Failed)
- At-Risk Students (Score < 40 or Attendance < 60%): ${atRiskStats?.count || 0} students (${atRiskStats?.percentage || 0}%)

CALCULATED CORRELATIONS:
- Attendance vs Exam Score: Pearson r = ${correlations.attVsScore?.r}, R² = ${correlations.attVsScore?.rSquared}, Strength = ${correlations.attVsScore?.strength}
- Daily Study Hours vs Exam Score: Pearson r = ${correlations.studyVsScore?.r}, R² = ${correlations.studyVsScore?.rSquared}, Slope = ${correlations.studyVsScore?.slope} pts/hr
- Attendance vs Study Hours: Pearson r = ${correlations.attVsStudy?.r}

COURSE BREAKDOWN:
${JSON.stringify(courseSummary || [], null, 2)}

ACTIVE FILTERS:
${JSON.stringify(activeFilters || 'None')}

TASK:
Produce a rigorous, professional Data Science summary. Return JSON matching the requested structure.
Format strictly with these keys:
{
  "summary": "2-3 sentence executive synthesis of cohort academic patterns and key statistical drivers",
  "keyFindings": ["3 to 4 concise bullet points detailing correlation strengths, attendance bracket divergences, and course benchmarks"],
  "academicRecommendations": ["3 data-backed institutional suggestions for academic advising and curriculum support"],
  "limitationsNote": "Clear statement emphasizing correlation does not imply causation and external academic factors"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const text = response.text || '{}';
    let parsedJson;
    try {
      parsedJson = JSON.parse(text);
    } catch {
      parsedJson = {
        summary: text,
        keyFindings: ['Grounded in calculated correlations and distribution percentiles.'],
        academicRecommendations: ['Focus intervention on low attendance brackets.'],
        limitationsNote: 'Correlation does not imply causation.',
      };
    }

    return res.json({
      ...parsedJson,
      isFallback: false,
    });
  } catch (error: any) {
    console.error('Gemini insight error:', error);
    return res.status(500).json({
      error: 'Failed to generate AI insights',
      message: error?.message || 'Server error',
    });
  }
});

// Vite middleware or production static serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Student Analytics Server running on http://localhost:${PORT}`);
  });
}

startServer();
