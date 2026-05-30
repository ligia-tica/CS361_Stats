const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, '../MainProgram/server/data.json');

app.use(cors());
app.use(express.json());

const readData = () => JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));

// GET - Overall stats summary
app.get('/api/stats', (req, res) => {
  const data = readData();
  const workouts = data.workouts;

  if (workouts.length === 0) {
    return res.status(200).json({
      totalWorkouts: 0,
      mostUsedExercise: 'N/A',
      highestWeight: 'N/A'
    });
  }

  // Total workouts
  const totalWorkouts = workouts.length;

  // Most used exercise
  const exerciseCounts = {};
  workouts.forEach(w => {
    exerciseCounts[w.exercise] = (exerciseCounts[w.exercise] || 0) + 1;
  });
  const mostUsedExercise = Object.keys(exerciseCounts).reduce((a, b) =>
    exerciseCounts[a] > exerciseCounts[b] ? a : b
  );

  // Highest weight overall
  const highestWeight = workouts.reduce((max, w) => {
    const weight = parseFloat(w.weight);
    return weight > max ? weight : max;
  }, 0);

  res.status(200).json({ totalWorkouts, mostUsedExercise, highestWeight: `${highestWeight} lbs` });
});

// GET - Personal records per exercise
app.get('/api/stats/records', (req, res) => {
  const data = readData();
  const workouts = data.workouts;

  if (workouts.length === 0) {
    return res.status(200).json([]);
  }

  const records = {};
  workouts.forEach(w => {
    const weight = parseFloat(w.weight);
    if (!records[w.exercise] || weight > records[w.exercise]) {
      records[w.exercise] = weight;
    }
  });

  const result = Object.keys(records).map(exercise => ({
    exercise,
    highestWeight: `${records[exercise]} lbs`
  }));

  res.status(200).json(result);
});

app.listen(3003, () => console.log('Stats service running on port 3003'));