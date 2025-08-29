const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

const dataPath = path.join(__dirname, 'data.json');

// Helper function to read data from the file
async function readData() {
    try {
        const data = await fs.readFile(dataPath, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        // If file doesn't exist, create it with default data
        if (error.code === 'ENOENT') {
            const initialData = {
                status: 'on',
                news: [],
                tournaments: []
            };
            await fs.writeFile(dataPath, JSON.stringify(initialData, null, 2));
            return initialData;
        }
        throw error;
    }
}

// Helper function to write data to the file
async function writeData(data) {
    return fs.writeFile(dataPath, JSON.stringify(data, null, 2));
}

// API Endpoints
app.get('/api/status', async (req, res) => {
    try {
        const data = await readData();
        res.json({ status: data.status });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to read status' });
    }
});

app.post('/api/status', async (req, res) => {
    try {
        const { newStatus } = req.body;
        const data = await readData();
        data.status = newStatus;
        await writeData(data);
        res.json({ success: true, status: newStatus });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to update status' });
    }
});

app.get('/api/news', async (req, res) => {
    try {
        const data = await readData();
        res.json(data.news);
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to read news' });
    }
});

app.post('/api/news', async (req, res) => {
    try {
        const { title, description } = req.body;
        const data = await readData();
        data.news.push({ title, description });
        await writeData(data);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to add news' });
    }
});

app.delete('/api/news/:index', async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const data = await readData();
        if (index >= 0 && index < data.news.length) {
            data.news.splice(index, 1);
            await writeData(data);
            res.json({ success: true });
        } else {
            res.status(404).json({ success: false, error: 'News not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to delete news' });
    }
});

app.get('/api/tournaments', async (req, res) => {
    try {
        const data = await readData();
        res.json(data.tournaments);
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to read tournaments' });
    }
});

app.post('/api/tournaments', async (req, res) => {
    try {
        const { title, description, start, end } = req.body;
        const data = await readData();
        data.tournaments.push({ title, description, start, end });
        await writeData(data);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to add tournament' });
    }
});

app.delete('/api/tournaments/:index', async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const data = await readData();
        if (index >= 0 && index < data.tournaments.length) {
            data.tournaments.splice(index, 1);
            await writeData(data);
            res.json({ success: true });
        } else {
            res.status(404).json({ success: false, error: 'Tournament not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to delete tournament' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});