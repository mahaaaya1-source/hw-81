import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import Link from './models/Link';

const app = express();
const port = 8008;

app.use(cors());
app.use(express.json());

mongoose.set('strictQuery', false);

const generateShortUrl = (): string => {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const length = Math.floor(Math.random() * 2) + 6;
  let result = '';

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    result += chars[randomIndex];
  }

  return result;
};

const createUniqueShortUrl = async (): Promise<string> => {
  let shortUrl = generateShortUrl();
  let existingLink = await Link.findOne({shortUrl});

  while (existingLink) {
    shortUrl = generateShortUrl();
    existingLink = await Link.findOne({shortUrl});
  }

  return shortUrl;
};

app.post('/links', async (req, res) => {
  try {
    const {url} = req.body as {url?: string};

    if (!url || !url.trim()) {
      return res.status(400).send({error: 'URL is required'});
    }

    const shortUrl = await createUniqueShortUrl();

    const link = new Link({
      originalUrl: url.trim(),
      shortUrl,
    });

    await link.save();

    return res.send({
      _id: link._id,
      originalUrl: link.originalUrl,
      shortUrl: link.shortUrl,
    });
  } catch (error) {
    return res.sendStatus(500);
  }
});

app.get('/:shortUrl', async (req, res) => {
  try {
    const {shortUrl} = req.params;

    const link = await Link.findOne({shortUrl});

    if (!link) {
      return res.sendStatus(404);
    }

    return res.status(301).redirect(link.originalUrl);
  } catch (error) {
    return res.sendStatus(500);
  }
});

const run = async (): Promise<void> => {
  await mongoose.connect('mongodb://127.0.0.1:27017/shortener');

  app.listen(port, () => {
    console.log(`Server started on ${port} port!`);
  });
};

void run();