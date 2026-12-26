const router = require('express').Router();
const Task = require('../models/Task');

router.use(require('../middleware/auth'));
// only these fields can be set by the client
const FIELDS = ['title', 'description', 'priority', 'dueDate', 'completed'];
const pick = (body = {}) => Object.fromEntries(FIELDS.filter((k) => k in body).map((k) => [k, body[k]]));

router.get('/', async (req, res) => {
  const { status, priority, q } = req.query;
  const filter = { user: req.userId };
  if (status === 'active') filter.completed = false;
  if (status === 'completed') filter.completed = true;
  if (['low', 'medium', 'high'].includes(priority)) filter.priority = priority;
  if (typeof q === 'string' && q.trim()) filter.title = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  res.json(await Task.find(filter).sort('-createdAt'));
});

router.get('/:id', async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.userId });
  if (!task) return res.status(404).json({ message: 'Task not found' });
  res.json(task);
});

router.post('/', async (req, res) => {
  res.status(201).json(await Task.create({ ...pick(req.body), user: req.userId }));
});

router.put('/:id', async (req, res) => {
  const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.userId }, pick(req.body), { new: true, runValidators: true });
  if (!task) return res.status(404).json({ message: 'Task not found' });
  res.json(task);
});

router.delete('/:id', async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!task) return res.status(404).json({ message: 'Task not found' });
  res.json({ message: 'Task deleted' });
});

module.exports = router;
