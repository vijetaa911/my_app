const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;
const { version } = require('./package.json');

app.get('/', (req, res) => {
  res.send(`Hello from CI/CD pipeline! and workflow - Version ${version}`);
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`Running on port ${PORT}`));
}

module.exports = app;