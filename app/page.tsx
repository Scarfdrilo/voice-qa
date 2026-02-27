'use client';

import { useState, useEffect } from 'react';

interface Question {
  id: string;
  text: string;
  author: string;
  timestamp: Date;
  answered: boolean;
}

export default function Home() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Load questions from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('voice-qa-questions');
    if (saved) {
      setQuestions(JSON.parse(saved));
    }
  }, []);

  // Save questions to localStorage
  useEffect(() => {
    localStorage.setItem('voice-qa-questions', JSON.stringify(questions));
  }, [questions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;

    const question: Question = {
      id: Date.now().toString(),
      text: newQuestion,
      author: authorName || 'Anónimo',
      timestamp: new Date(),
      answered: false,
    };

    setQuestions([question, ...questions]);
    setNewQuestion('');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  const markAsAnswered = (id: string) => {
    setQuestions(questions.map(q => 
      q.id === id ? { ...q, answered: !q.answered } : q
    ));
  };

  const deleteQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const clearAll = () => {
    if (confirm('¿Borrar todas las preguntas?')) {
      setQuestions([]);
    }
  };

  const pendingQuestions = questions.filter(q => !q.answered);
  const answeredQuestions = questions.filter(q => q.answered);

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-900 via-violet-900 to-indigo-900">
      {/* Header */}
      <header className="bg-black/30 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">🎙️ Voice Q&A</h1>
              <p className="text-purple-300 mt-1">Haz tu pregunta en vivo</p>
            </div>
            <button
              onClick={() => setIsAdmin(!isAdmin)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                isAdmin 
                  ? 'bg-green-500 text-white' 
                  : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              {isAdmin ? '🔓 Admin' : '👤 Modo Vista'}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Submit Question Form */}
        <section className="bg-white/10 backdrop-blur-md rounded-2xl p-6 mb-8 border border-white/20">
          <h2 className="text-xl font-semibold text-white mb-4">💬 Envía tu pregunta</h2>
          
          {submitted && (
            <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-4 mb-4">
              <p className="text-green-300">✅ ¡Pregunta enviada! La verán en pantalla.</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Tu nombre (opcional)"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <textarea
              placeholder="Escribe tu pregunta aquí..."
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
            />
            <button
              type="submit"
              disabled={!newQuestion.trim()}
              className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Enviar Pregunta 🚀
            </button>
          </form>
        </section>

        {/* Admin Controls */}
        {isAdmin && (
          <div className="flex gap-4 mb-6">
            <div className="bg-purple-500/20 px-4 py-2 rounded-full text-purple-300">
              📊 {pendingQuestions.length} pendientes
            </div>
            <div className="bg-green-500/20 px-4 py-2 rounded-full text-green-300">
              ✅ {answeredQuestions.length} respondidas
            </div>
            {questions.length > 0 && (
              <button
                onClick={clearAll}
                className="bg-red-500/20 px-4 py-2 rounded-full text-red-300 hover:bg-red-500/30 transition-all"
              >
                🗑️ Limpiar todo
              </button>
            )}
          </div>
        )}

        {/* Questions List */}
        <section>
          <h2 className="text-xl font-semibold text-white mb-4">
            📋 Preguntas {isAdmin ? 'Pendientes' : 'Recientes'}
          </h2>

          {pendingQuestions.length === 0 ? (
            <div className="bg-white/5 rounded-2xl p-8 text-center">
              <p className="text-white/50 text-lg">No hay preguntas aún...</p>
              <p className="text-white/30 mt-2">¡Sé el primero en preguntar! 🙋</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingQuestions.map((question) => (
                <div
                  key={question.id}
                  className="bg-white/10 backdrop-blur-md rounded-xl p-5 border border-white/20 hover:border-purple-500/50 transition-all"
                >
                  <p className="text-white text-lg mb-3">{question.text}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-sm text-white/50">
                      <span>👤 {question.author}</span>
                      <span>•</span>
                      <span>{new Date(question.timestamp).toLocaleTimeString()}</span>
                    </div>
                    {isAdmin && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => markAsAnswered(question.id)}
                          className="px-3 py-1 bg-green-500/20 text-green-300 rounded-lg hover:bg-green-500/30 transition-all text-sm"
                        >
                          ✅ Respondida
                        </button>
                        <button
                          onClick={() => deleteQuestion(question.id)}
                          className="px-3 py-1 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-all text-sm"
                        >
                          🗑️
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Answered Questions */}
          {isAdmin && answeredQuestions.length > 0 && (
            <>
              <h3 className="text-lg font-semibold text-white/70 mt-8 mb-4">
                ✅ Respondidas
              </h3>
              <div className="space-y-3 opacity-60">
                {answeredQuestions.map((question) => (
                  <div
                    key={question.id}
                    className="bg-white/5 rounded-xl p-4 border border-white/10"
                  >
                    <p className="text-white/70 line-through">{question.text}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm text-white/40">👤 {question.author}</span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => markAsAnswered(question.id)}
                          className="px-3 py-1 bg-yellow-500/20 text-yellow-300 rounded-lg hover:bg-yellow-500/30 transition-all text-sm"
                        >
                          ↩️ Restaurar
                        </button>
                        <button
                          onClick={() => deleteQuestion(question.id)}
                          className="px-3 py-1 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-all text-sm"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Footer */}
      <footer className="mt-auto py-6 text-center text-white/30 text-sm">
        Hecho con 💜 para charlas en vivo
      </footer>
    </main>
  );
}
