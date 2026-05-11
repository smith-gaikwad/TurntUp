const express = require('express');
const { getConcerts, getConcertById } = require('../controllers/concertController');

const router = express.Router();

router.get('/', getConcerts);
router.get('/:id', getConcertById);

module.exports = router;
