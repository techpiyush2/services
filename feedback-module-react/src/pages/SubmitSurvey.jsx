import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useToast } from '../components/common/NotificationProvider';

export default function SubmitSurvey() {
  const toast = useToast();
  const { id } = useParams();
  const [survey, setSurvey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form state
  const [score, setScore] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const fetchSurvey = async () => {
      try {
        const data = await api.feedback.getPublicSurvey(id);
        setSurvey(data);
      } catch (err) {
        setError(err.message || 'Survey not found or inactive');
      } finally {
        setLoading(false);
      }
    };
    fetchSurvey();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (score === null && survey?.type !== 'Custom') {
      toast.warning('Please select a rating score');
      return;
    }

    try {
      await api.feedback.submit(id, score, feedbackText, { name, email });
      setSubmitted(true);
    } catch (err) {
      toast.error(err.message || 'Failed to submit response');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#F8FAFC' }}>
        <div className="spin" style={{ width: 40, height: 40, border: '4px solid var(--blue-100)', borderTopColor: 'var(--blue-500)', borderRadius: '50%' }}></div>
      </div>
    );
  }

  if (error || !survey) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#F8FAFC', padding: 20 }}>
        <div className="card" style={{ maxWidth: 450, textAlign: 'center' }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>⚠️</div>
          <h2 className="t-h2 c-heading" style={{ marginBottom: 12 }}>Unable to Load Survey</h2>
          <p className="t-body c-muted" style={{ marginBottom: 24 }}>{error || 'This survey might have been paused or closed.'}</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#F8FAFC', padding: 20 }}>
        <div className="card animate-slideUp" style={{ maxWidth: 500, textAlign: 'center', padding: '40px 32px' }}>
          <div style={{ fontSize: 60, marginBottom: 20, color: 'var(--green-500)', animation: 'pulse-ring 2s infinite' }}>✓</div>
          <h2 className="t-h2 c-heading" style={{ marginBottom: 12 }}>Thank you!</h2>
          <p className="t-body c-muted" style={{ marginBottom: 24 }}>Your feedback has been submitted successfully. We appreciate your valuable insights.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFC', padding: '60px 20px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div className="card animate-fadeIn" style={{ width: '100%', maxWidth: 580, padding: '36px 30px', boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ borderBottom: '1px solid var(--gray-200)', paddingBottom: 20, marginBottom: 24 }}>
          <h2 className="t-h2 c-heading" style={{ fontSize: 24, marginBottom: 8 }}>{survey.title}</h2>
          {survey.description && <p className="t-body c-muted" style={{ fontSize: 14 }}>{survey.description}</p>}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* NPS Rating block */}
          {survey.type === 'NPS' && (
            <div>
              <label className="input-label" style={{ fontSize: 14, marginBottom: 12, display: 'block' }}>
                How likely are you to recommend us to a friend or colleague?
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'space-between', marginBottom: 8 }}>
                {[...Array(11).keys()].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setScore(val)}
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: '8px',
                      fontSize: 14,
                      fontWeight: 600,
                      border: '1px solid var(--gray-300)',
                      background: score === val ? 'var(--blue-500)' : 'white',
                      color: score === val ? 'white' : 'var(--gray-700)',
                      transition: 'all var(--t-fast)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    {val}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--gray-400)' }}>
                <span>0 - Not Likely</span>
                <span>10 - Extremely Likely</span>
              </div>
            </div>
          )}

          {/* CSAT Rating block */}
          {survey.type === 'CSAT' && (
            <div>
              <label className="input-label" style={{ fontSize: 14, marginBottom: 12, display: 'block' }}>
                How satisfied are you with our service?
              </label>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 8 }}>
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setScore(val)}
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: '50%',
                      fontSize: 20,
                      border: '1px solid var(--gray-300)',
                      background: score === val ? 'var(--blue-500)' : 'white',
                      color: score === val ? 'white' : 'var(--gray-700)',
                      transition: 'all var(--t-fast)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    {val}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--gray-400)', width: '80%', margin: '0 auto' }}>
                <span>1 - Dissatisfied</span>
                <span>5 - Very Satisfied</span>
              </div>
            </div>
          )}

          {/* Feedback Text Input */}
          <div className="input-group">
            <label className="input-label" style={{ fontSize: 14 }}>Additional Comments or Feedback</label>
            <textarea
              className="input"
              rows={4}
              placeholder="Tell us about your experience..."
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              style={{ resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="input-group">
              <label className="input-label">Your Name (Optional)</label>
              <input
                type="text"
                className="input"
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label className="input-label">Your Email (Optional)</label>
              <input
                type="email"
                className="input"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}>
            Submit Feedback
          </button>
        </form>
      </div>
    </div>
  );
}
