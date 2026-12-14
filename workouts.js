const exercises = {
  march: { name: 'March in place', dose: '30 seconds', cue: 'Stand tall and alternate lifting each knee.', seconds: 30 },
  squat: { name: 'Bodyweight squat', dose: '10 reps', cue: 'Sit your hips back and rise through both feet.' },
  wall: { name: 'Wall push-up', dose: '10 reps', cue: 'Keep your body straight as you bend and extend your arms.' },
  bridge: { name: 'Glute bridge', dose: '12 reps', cue: 'Plant both feet and lift your hips with control.' },
  plank: { name: 'Forearm plank', dose: '20 seconds', cue: 'Keep your elbows under your shoulders and breathe steadily.', seconds: 20 },
  bird: { name: 'Bird dog', dose: '8 reps per side', cue: 'Reach opposite arm and leg without twisting your hips.' },
  lunge: { name: 'Reverse lunge', dose: '6 reps per side', cue: 'Step back and lower with your front foot flat.' },
  calf: { name: 'Standing calf raise', dose: '12 reps', cue: 'Lift your heels slowly, then lower with control.' }
};

const workouts = [
  { id: 'foundation', name: 'Full-body foundations', group: 'Full body', level: 'Beginner', description: 'A short bodyweight session you can do in a small space.', moves: ['march', 'squat', 'wall', 'bridge', 'plank'] },
  { id: 'legs', name: 'Lower-body strength', group: 'Lower body', level: 'Beginner', description: 'Work your legs and hips with deliberate, simple movements.', moves: ['march', 'squat', 'lunge', 'calf'] },
  { id: 'core', name: 'Core and balance', group: 'Core', level: 'Beginner', description: 'Practice steady positions and controlled movement.', moves: ['bridge', 'bird', 'plank'] },
  { id: 'upper', name: 'Upper-body reset', group: 'Upper body', level: 'Beginner', description: 'A short sequence for shoulders, arms, and trunk.', moves: ['march', 'wall', 'bird', 'plank'] }
];
