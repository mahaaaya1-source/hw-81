import {useState} from 'react';
import axios from 'axios';
import type {ShortLink} from './types';

const App = () => {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState<ShortLink | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submitForm = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!url.trim()) {
      setError('Введите ссылку');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setResult(null);

      const response = await axios.post<ShortLink>('http://localhost:8008/links', {
        url: url.trim(),
      });

      setResult(response.data);
      setUrl('');
    } catch (error) {
      setError('Ошибка при создании короткой ссылки');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="box">
        <h1 className="title">Укоротитель ссылок</h1>

        <form onSubmit={submitForm} className="form">
          <input
            className="input"
            type="text"
            placeholder="Вставь ссылку"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />

          <button className="button" type="submit" disabled={loading}>
            {loading ? 'Загрузка...' : 'Сократить'}
          </button>
        </form>

        {error ? <p className="error">{error}</p> : null}

        {result ? (
          <div className="result">
            <p className="label">Короткая ссылка:</p>
            <a
              href={`http://localhost:8008/${result.shortUrl}`}
              target="_blank"
              rel="noreferrer"
            >
              {`http://localhost:8008/${result.shortUrl}`}
            </a>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default App;