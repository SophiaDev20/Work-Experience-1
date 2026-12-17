const path = require('path');
const express = require('express');
const { sendToSupport } = require('./support');


const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

app.post('/contact', (req, res) => {
  console.log("contact route reached")
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const message = (req.body.message || '').trim();
  const website = (req.body.website || '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, email and message.' });
  }

  // Keep your honeypot and timing checks below this point.

  if (website) {
  console.log('Honeypot submission dropped');
  return res.json({ ok: true });
}

  // Read the timestamp submitted by the hidden form field.
  const submittedAt = Number(req.body.timingField);
  const elapsed = Date.now() - submittedAt;

   console.log({ submittedAt, elapsed });

  // Treat missing or invalid timestamps as too fast, too.
  if (!Number.isFinite(submittedAt) || elapsed < 3000) {
    return res.json({ ok: true }); // Don't call sendToSupport
  }

  console.log('sendToSupport reached');

  sendToSupport({ name, email, message });
  res.json({ ok: true });

});


app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});
