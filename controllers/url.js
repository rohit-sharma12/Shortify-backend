const shortid = require('shortid');
const URL = require('../models/url');

async function handleGenerateNewShortUrl(req, res) {
    const body = req.body;
    if (!body || !body.url) return res.status(400).json({ error: 'url is required' });
    const shortID = shortid.generate();

    await URL.create({
        shortId: shortID,
        redirectURL: body.url,
        visitHistory: [],
        createdBy: req.user._id,
    });
    return res.render('home', {
        id: shortID,
    })

}

async function handleGetAnalytics(req, res) {
    const shortId = req.params.shortId;
    const result = await URL.findOne({ shortId })
    if (!result) {
        return res.status(404).json({ error: 'Short URL not found' });
    }
    const visits = result.visitHistory || [];
    return res.json({
        totalClicks: visits.length,
        analytics: visits,
    });
}

// Redirect handler for GET /url/:shortId
async function handleRedirect(req, res) {
    const shortId = req.params.shortId;
    // push visit record and return the updated document
    const entry = await URL.findOneAndUpdate(
        { shortId },
        { $push: { visitHistory: { timeStamp: Date.now() } } },
        { new: true }
    );

    if (!entry) {
        return res.status(404).send('Short URL not found');
    }

    if (!entry.redirectURL) {
        return res.status(500).send('Redirect target is missing');
    }

    return res.redirect(entry.redirectURL);
}

module.exports = { handleGenerateNewShortUrl, handleGetAnalytics, handleRedirect };