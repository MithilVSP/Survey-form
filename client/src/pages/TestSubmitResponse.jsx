import React, { useState } from 'react';
import axios from 'axios';

const TestSubmitResponse = () => {
  const [surveyId, setSurveyId] = useState('');
  const [answersText, setAnswersText] = useState(`[
  {
    "questionId": "PUT_QUESTION_ID_HERE",
    "answer": "Your answer here"
  }
]`);
  const [startTime, setStartTime] = useState('');
  const [completionTime, setCompletionTime] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);

    if (!surveyId) {
      setError('Please provide a surveyId or shareUrl.');
      return;
    }

    let answers;
    try {
      answers = JSON.parse(answersText);
      if (!Array.isArray(answers)) throw new Error('Answers must be a JSON array');
    } catch (err) {
      setError('Invalid JSON in answers: ' + err.message);
      return;
    }

    const metadata = {};
    if (startTime) metadata.startTime = startTime;
    if (completionTime) metadata.completionTime = Number(completionTime) || undefined;

    setLoading(true);
    try {
      const resp = await axios.post('/api/responses', {
        surveyId,
        answers,
        metadata
      });
      setResult(resp.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-semibold mb-4">Test: Submit Survey Response</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Survey ID or shareUrl</label>
          <input
            type="text"
            value={surveyId}
            onChange={(e) => setSurveyId(e.target.value)}
            placeholder="e.g. 64abc... or my-survey-share-url"
            className="mt-1 block w-full rounded border px-3 py-2"
          />
          <p className="text-xs text-gray-500 mt-1">Use the survey's _id or its public shareUrl (for anonymous public surveys).</p>
        </div>

        <div>
          <label className="block text-sm font-medium">Answers (JSON array)</label>
          <textarea
            value={answersText}
            onChange={(e) => setAnswersText(e.target.value)}
            rows={10}
            className="mt-1 block w-full rounded border px-3 py-2 font-mono text-sm"
          />
          <p className="text-xs text-gray-500 mt-1">Each item should be {"{ \"questionId\": \"...\", \"answer\": ... }"}. For multiple choice use an array for answer.</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium">Start time (ISO)</label>
            <input
              type="text"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              placeholder="2025-09-06T10:00:00.000Z"
              className="mt-1 block w-full rounded border px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Completion time (seconds)</label>
            <input
              type="number"
              value={completionTime}
              onChange={(e) => setCompletionTime(e.target.value)}
              placeholder="38"
              className="mt-1 block w-full rounded border px-3 py-2"
            />
          </div>
        </div>

        <div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded"
          >
            {loading ? 'Submitting...' : 'Submit Response'}
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-4 p-3 bg-red-50 text-red-700 rounded">Error: {error}</div>
      )}

      {result && (
        <div className="mt-4 p-3 bg-green-50 text-green-700 rounded">
          <pre className="whitespace-pre-wrap">{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}

      <div className="mt-6 text-sm text-gray-600">
        <strong>Note:</strong> If the survey is not active or the survey disallows multiple responses for authenticated users you may receive an error. For anonymous submissions provide a public shareUrl or ensure the survey allows anonymous responses.
      </div>
    </div>
  );
};

export default TestSubmitResponse;
