const express = require('express')
const cors = require('cors')
const Song = require('./models/song')

const app = express()
app.use(cors())

app.use(express.json()) // use json

const router = express.Router()

// get all songs
router.get('/songs', async(req,res) => {
    try {
        const songs = await Song.find({})
        res.send(songs)
        console.log(songs)
    } catch (error) {
        console.log(error)
    }
})

// get single song by id
router.get('/songs/:id', async(req, res) => {
    try {
        const song = await Song.findById(req.params.id)
        res.json(song)
    } catch(error) {
        res.status(400).send(error)
    }
})

// add new song
router.post('/songs', async(req, res) => {
    try {
        const song = new Song(req.body)
        await song.save()
        res.status(201).json(song)
    } catch (error) {
        res.status(400).send(error.message)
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
    } catch (error) {
        res.status(400).send(error)
    }
})

// update song
router.put('/songs/:id', async(req, res) => {
    try {
        const song = req.body
        await Song.updateOne({ _id: req.params.id }, song)
        res.sendStatus(204)
    } catch (error) {
        res.status(400).send(error)
    }
})

app.use('/api', router)

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
    console.log('Listening')
})
