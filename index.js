require('dotenv').config()
const express = require('express')
const { createPool } = require('mysql2/promise');
const session = require('express-session')
const msession = require('express-mysql-session')( session )
const multer = require('multer')
const cookie = require('cookie-parser');
const userA = require('ua-parser-js')
const fs = require('fs')
const db = JSON.parse(process.env.DATABASE)
const conn = createPool({ 
  ...db, connectionLimit: 10
})
const MysqlStore = new msession({
    ...db,
    expiration: 1000*60*30,
    clearExpired: true,
    checkExpirationInterval: 1000*60*15
})
const storage = (multer.diskStorage({
    destination: 'upper/',
    filename: ( req, file, ccb ) => {
        ccb( null, Date.now()+'_'+file.originalname )
    } 
}))
const upper = multer({ storage })
const app = express()
app.use( express.urlencoded({ extends: true }) )
app.use( express.json() )
app.use( cookie() )
app.use( session({
    secret: process.env.KEY,
    resave: false,
    saveUninitialized: false,
store: MysqlStore,
cookie:{
    sameSite: 'strict', secure: false, httpOnly: true
}
}))
app.use( async ( req, res, next ) =>{
    if ( !req.session.confirm && req.method == 'GET' )
    req.session.confirm = true;
    if ( !req.cookies.user ){
        const device = new userA(req.headers['user-agent']).getResult()
        const { v4: uuidv4 } = await import('uuid')
        res.cookie('user',{ id:uuidv4(), time: Date.now(), device }, {
            httpOnly: true, secure: false, sameSite: 'strict', maxAge: 60_000*60*24*365
        })
        console.log('registrando...')
}
    next()
})
app.get('/out',(req,res)=>{res.clearCookie('user');res.redirect('/')})
app.use( express.static('./static') )
app.get('/', ( req, res, next ) =>{
    next()
})
app.get('/postnews', (req, res)=>{
    if ( req.session.channel ) return res.redirect('/postnews/painel')
    res.type('text/html').send( fs.readFileSync('./pages/postnews/index.html', 'utf-8'))
})
app.get('/postnews/create', (req, res)=>{
    res.type('text/html').send( fs.readFileSync('./pages/postnews/create.html', 'utf-8'))
})
app.post('/postnews', async ( req, res ) => {
    const { userphone, password } = req.body 
    const [r] = await conn.query('SELECT channelid, name, description, address FROM channel WHERE password = ?;', [ userphone + '@' + password ] )
    if ( !r[0] ) return res.type('text/html').send( fs.readFileSync('./pages/err/tryagain.html', 'utf8') )
    //req.session.regenerate( err => console.log(' erro ao regenerar: ', err ))
    req.session.channel = r[0]
    setTimeout(()=>res.redirect('/postnews/painel'),500)
})
app.use((req, res, next ) => {
  next()
})
app.get('/postnews/painel', ( req, res)=>{
    if ( !req.session.channel ) return res.send( fs.readFileSync('./pages/err/tryagain.html', 'utf8') )
    res.send(fs.readFileSync('./pages/postnews/painel.html', 'utf8'))
})
app.post('/postnews/painel/setnews', upper.single('image'), async ( req, res ) => {
    const { title, description, intro, local } = req.body;
    if ( req.file?.filename )
    req.file.buffer = fs.readFileSync( './upper/'+req.file?.filename )
    if ( !( title && description && intro && local && req.session.channel ) ) return res.type('application/json').status( 404 ).json( { bug: true, ok: false } );
    const [r] = await conn.query(`INSERT INTO news( title, info, intro, local, channel ${ req.file?.buffer ? ", thumb " : "" } ) VALUES(?,?,?,?,?${ req.file?.buffer ? ", ?" : "" });`, [ title, description, intro, local, req.session.channel.channelid, req.file?.buffer ] )
    res.type('application/json').status( 200 ).json({ ok: true, bug: false });
})
app.post('/postnews/create', upper.single('image'), async ( req, res ) => {
    const { name, description, password, tel, confirm } = req.body;
    if ( req.file?.filename )
    req.file.buffer = fs.readFileSync( './upper/'+req.file?.filename )
    console.log('...1', confirm )
    if ( !( password && description && name && tel && confirm == 'chavetinha' )  ) return res.type('application/json').json( { bug: true, ok: false, content:'Conirmacao errada!' } );
    console.log('...2')
    const [r] = await conn.query(`INSERT INTO channel( name, description, password, address ${ req.file?.buffer ? ", image " : "" } ) VALUES(?,?,?,?${ req.file?.buffer ? ", ?" : "" });`, [ name, description, tel+'@'+password, "*", req.file?.buffer ] )
    res.type('application/json').json({ ok: true, bug: false, content: 'Oparacao realizada', r });
})
app.post('/channel/upimage', upper.single('image'), async ( req, res ) => {
    if ( req.file?.filename )
    req.file.buffer = fs.readFileSync( './upper/'+req.file?.filename )
    if ( !req.file?.filename  ) return res.type('application/json').json( { bug: true, ok: false, content:'Conirmacao errada!' } );
    const [r] = await conn.query(`UPDATE channel SET image = ? WHERE channelid = ?;`, [ req.file?.buffer, req.session.channel.channelid ] )
    res.type('application/json').json({ ok: true, bug: false, content: 'Oparacao realizada', r });
})
app.post('/channel/update', async ( req, res ) => {
    const { column, data } = req.body;
    if ( !( data && column )  ) return res.type('application/json').json( { bug: true, ok: false, content:'Conirmacao errada!' } );
    const [r] = await conn.query(`UPDATE channel SET ?? = ? WHERE channelid = ?;`, [ column, data, req.session.channel.channelid ] )
    req.session.channel[ column ] = data;
    res.type('application/json').json({ ok: true, bug: false, content: 'Oparacao realizada', r });
})
app.post('/postnews/painel/update/:id', upper.single('image'), async ( req, res ) => {
    const { title, description, intro, local } = req.body;
    if ( !( title && description && intro && local && req.session.channel ) ) return res.type('application/json').status( 404 ).json( { bug: true, ok: false } );
    if ( req.file?.filename )
    req.file.buffer = fs.readFileSync( './upper/'+req.file?.filename )
    const [r] = await conn.query(`UPDATE news SET title = ?, info = ?, intro = ?, local = ? ${ req.file?.buffer ? ", thumb = ?" : "" } WHERE channel = ? && newsid = ?;`, [ title, description, intro, local,eval(`${req.file?.buffer ? 'req.file.buffer,': ' '} req.session.channel.channelid`), req.params.id ] )
    res.type('application/json').status( 200 ).json({ ok: true, bug: false, r });
})

app.post('/postnews/painel/me', async ( req, res ) => {
    res.type('application/json').json( req.session.channel );
})

app.post('/postnews/painel/news', async ( req, res ) => {
    const id = req.session.channel.channelid;
    if ( !id ) return res.type('application/json').json( { bug: true, ok: false } );
    const [r] = await conn.query('SELECT title, intro, info, day, channel, local, newsid FROM news WHERE channel = ? ORDER BY newsid DESC;', [ id ] )
        res.type('application/json').json( r );
})
app.post('/postnews/painel/delnews/:id', async ( req, res ) =>{
    const [news] = await conn.query('DELETE FROM news WHERE newsid = ? AND channel = ?;',[ eval(req.params.id), eval(req.session.channel.channelid) ])
    if ( news.insertId ) return res.type('application/json').json( { ok: true } )
    res.type('application/json').json( { bug: true } )
})
app.post('/postnews/painel/news/:id', async ( req, res ) =>{
    const [news] = await conn.query('SELECT * FROM news WHERE newsid = ? && channel = ?;' ,[ req.params.id, req.session.channel.channelid ])
    res.type('application/json').json( news[0] )
})
app.get('/image/:id', async ( req, res ) =>{
    const [news] = await conn.query('SELECT thumb FROM news WHERE newsid = ?;' ,[ req.params.id ])
    if ( news[0] && news[0]['thumb'] )
    return res.type('image/jpg').end( news[0]['thumb'] )
res.type('image/jpg').end( Buffer.from(fs.readFileSync('./static/image/thumb.png')) )
})
app.get('/cimage/:id', async ( req, res ) =>{
    const [news] = await conn.query('SELECT image FROM channel WHERE channelid = ?;', [ req.params.id ])
    if ( news[0] && news[0]['image'] )
    return res.type('image/jpg').end( news[0]['image'] )
res.type('image/jpg').end( Buffer.from(fs.readFileSync('./static/image/thumb.png')) )
})
app.post('/news', async ( req, res ) =>{
    const [news] = await conn.query('SELECT n.newsid, n.title, n.intro, n.day, n.local, c.name AS channel FROM channel c JOIN news n ON n.channel = c.channelid ORDER BY n.newsid DESC LIMIT 20;')
    res.cookie('last',{ id: news[0]?.newsid },{ httpOnly: true, sameSite: 'lax', secure: false })
    res.type('application/json').json( news )
})

app.post('/namec', async ( req, res ) =>{
    const { id } = req.body
    if ( !id ) return res.status( 404 )
    const [news] = await conn.query('SELECT name FROM channel WHERE channelid = ?;',[ id ])
    res.type('application/json').json( ( news ) )
})

app.post('/sync', async ( req, res ) =>{
    const { last } = req.cookies
    const [news] = await conn.query(`SELECT n.newsid, n.title, n.day, n.local, n.intro, c.name AS channel FROM channel c JOIN news c ON n.channel = c.channelid ${ !last ? '' : `WHERE n.newsid > ${ last.id }` } ORDER BY n.newsid DESC LIMIT 4;`)
    res.type('application/json').json( ( news ) )
})

app.post('/news/:id', async ( req, res ) =>{
    const views = req.cookies['views']
    let array = []
    if ( views )  array = views
    array.push( req.params.id )
    const [news] = await conn.query('SELECT n.newsid, n.title, n.day, n.local, n.info, n.intro, c.name AS channel FROM channel c JOIN news n ON c.channelid = n.channel WHERE n.newsid = ?;',[ req.params.id ])
    const [r] = await conn.query('INSERT INTO views( news, user ) VALUES(?,?);',[ eval (req.params.id), (req.cookies.user.id)])
    res.cookie('views', array, { httpOnly: true, secure: false, sameSite: 'strict' })
    res.type('application/json').json( news )
})

app.post('/bnews', async ( req, res ) => {
    const [r] = await conn.query(`SELECT n.title, n.newsid, n.day, n.local, c.name AS channel, COUNT( v.news ) AS clicks FROM views v  JOIN news n ON n.newsid = v.news JOIN channel c ON c.channelid = n.channel ${ !req.cookies['views'] ? '' : `WHERE n.newsid NOT IN (${ req.cookies['views'].join(',')})`} GROUP BY n.newsid ORDER BY clicks DESC LIMIT 3;`)
    res.json( r )
})

app.use(( req, res ) => {
        res.status( 404 ).send( fs.readFileSync('./pages/err/404.html', 'utf8') )
})


app.listen( port = process.env.PORT || 3000, ()=>console.log('server running at %s', port ))