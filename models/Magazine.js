import mongoose from 'mongoose';

const magazineSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  issueNumber: {
    type: Number,
    required: true
  },
  publisher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Publisher', // Ссылка на модель Издателя
    required: true
  }
});

export default mongoose.model('Magazine', magazineSchema);