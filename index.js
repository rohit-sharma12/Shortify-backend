const express = require('express')
const urlRoute = require('./routes/url');
const { connectToMongoDB } = require('./connect');
const URL = require('./models/url')
const path = require('path');
const staticRoute = require('./routes/static.router');
const userRoute = require('./routes/user')
const cookieParser = require('cookie-parser');
const { checkAuthentication, restrictTo } = require('./middleware/auth')

const app = express();

connectToMongoDB('mongodb://localhost:27017/short-url').then(() => console.log('mongodb connected'));

app.set('view engine', 'ejs');
app.set('views', path.resolve('./views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(checkAuthentication);

app.use('/url', restrictTo(["NORMAL", 'ADMIN']), urlRoute)
app.use('/', staticRoute)
app.use('/user', userRoute)

app.get("/url/:shortId", async (req, res) => {
    const shortId = req.params.shortId;
    const entry = await URL.findOneAndUpdate(
        {
            shortId,
        },
        {
            $push: {
                visitHistory: {
                    timestamp: Date.now(),
                },
            },
        }
    );
    res.redirect(entry.redirectURL);
});

app.listen(8000, () => {
    console.log('Server Started Sucessfully');
});