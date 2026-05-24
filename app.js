import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';

import Tag from './models/Tag.js';
import Article from './models/Article.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());


mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Успешное подключение к MongoDB (media_db)'))
  .catch((err) => console.error(' Ошибка подключения к MongoDB:', err));




// 1. Создание тега
app.post('/tags', async (req, res) => {
  try {
    const { name } = req.body;
    const newTag = new Tag({ name });
    await newTag.save();
    res.status(201).json(newTag);
  } catch (error) {
    res.status(400).json({ message: 'Ошибка при создании тега', error: error.message });
  }
});

// 2. Создание статьи со связыванием тегов
app.post('/articles', async (req, res) => {
  try {
    const { title, content, tagIds } = req.body; // tagIds — массив ID тегов из Postman
    const newArticle = new Article({ title, content });

    if (tagIds && tagIds.length > 0) {
      const tags = await Tag.find({ _id: { $in: tagIds } });

      for (let tag of tags) {
        newArticle.tags.push(tag._id);       // Привязываем тег к статье
        tag.articles.push(newArticle._id);   // Привязываем статью к тегу
        await tag.save();                    // Сохраняем обновленный тег
      }
    }

    await newArticle.save(); // Сохраняем саму статью
    res.status(201).json(newArticle);
  } catch (error) {
    res.status(400).json({ message: 'Ошибка при создании статьи', error: error.message });
  }
});

// 3. Получение всех статей с раскрытыми тегами (через populate)
app.get('/articles', async (req, res) => {
  try {
    const articles = await Article.find().populate('tags');
    res.status(200).json(articles);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при получении статей', error: error.message });
  }
});


// Запуск сервера 
app.listen(PORT, () => {
  console.log(` Сервер успешно запущен на порту ${PORT}`);
});