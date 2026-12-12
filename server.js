const express = require('express')
const cors = require('cors')
const jwt = require('jwt-simple')
const Song = require('./models/song')
const User = require('./models/user')
const bcrypt = require('bcryptjs')

const app = express()
app.use(cors())

app.use(express.json()) // use json

const router = express.Router()
const secret = process.env.JWT_SECRET || "supersecret"

// add new user
router.post('/user', async(req, res) => {
    if (!req.body.username || !req.body.password) {
        res.status(400).json({ err: "Missing username and/or password" })
        return
    }

    // create hash to encrypt the password
    const hash = bcrypt.hashSync(req.body.password, 10)

    const newUser = new User({
        username: req.body.username,
        password: hash,
        status: req.body.status
    })

    try {
        await newUser.save()
        res.sendStatus(201) // user created
    } catch (err) {
        res.status(400).send(err.message)
    }
})

// authenticate user to sign in
router.post('/auth', async(req, res) => {
    if (!req.body.username || !req.body.password) {
        res.status(400).json({ err: "Missing username and/or password" })
        return
    }

    // find user in the database
    try {
        const user = await User.findOne({ username: req.body.username })
        if (!user) {
            res.status(401).json({ err: "Invalid username or password" })
            return
        } else {
            // check the username and password to see if they match
            if (bcrypt.compareSync(req.body.password, user.password)) {
                const token = jwt.encode({ username: user.username }, secret)
                res.json({ token: token, username: user.username, userID: user._id })
            } else {
                res.status(401).json({ err: "Invalid username or password" })
            }
        }
    } catch (err) {
        res.status(400).send(err.message)
    }
})

// get all songs
router.get('/songs', async(req,res) => {
    try {
        const songs = await Song.find({})
        res.send(songs)
        console.log(songs)
    } catch (err) {
        console.log(err)
    }
})

// get single song by id
router.get('/songs/:id', async(req, res) => {
    try {
        const song = await Song.findById(req.params.id)
        res.json(song)
    } catch(err) {
        res.status(400).send(err)
    }
})

// add new song
router.post('/songs', async(req, res) => {
    try {
        const song = new Song(req.body)
        await song.save()
        res.status(201).json(song)
    } catch (err) {
        res.status(400).send(err.message)
    }
})

// delete song
router.delete('/delete/:id', async(req, res) => {
    try {
        const result = await Song.deleteOne({ _id: req.params.id })
        if (result.deletedCount === 0) {
            res.sendStatus(400)
        } else {
            res.sendStatus(204)
        }
    } catch (err) {
        res.status(400).send(err)
    }
})

// update song
router.put('/songs/:id', async(req, res) => {
    try {
        const song = req.body
        await Song.updateOne({ _id: req.params.id }, song)
        res.sendStatus(204)
    } catch (err) {
        res.status(400).send(err)
    }
})

// update user playlist array
router.put('/playlist', async(req, res) => {
    try {
        const user = await User.findById(req.body.userID)
        await user.updateOne({ $push: { playlist: req.body.songID }})
        console.log(user)
        res.sendStatus(204)
    } catch (err) {
        res.status(400).send(err)
    }
})

// get playlist
router.get('/user/playlist/:id', async(req, res) => {
    try {
        const user = await User.findById(req.params.id)
        const songIds = user.playlist
        const songs = await Song.find({ _id: { $in: songIds } })

        res.json(songs)
    } catch (err) {
        res.status(400).send(err)
    }
})

app.use('/api', router)

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
    console.log('Listening')
})
