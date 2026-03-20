const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const taskRoutes = require('./routes/taskRoutes');
const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect('mongodb+srv://prakashintern:prakash1602@prakash.5nkjuww.mongodb.net/', )
    .then(() => console.log('MongoDB connected'))

app.use('/api/tasks', taskRoutes);
app.listen(5000, () => {console.log('Server running on port 5000');});
app.get('/', (req, res) => {
    res.send('Backend is running!');
});