const cookieParser = require('cookie-parser')
const express = require('express')
const app = express()
require('dotenv').config()

app.use(express.urlencoded())
app.use(cookieParser())

app.set('view engine','ejs')
app.set('views','views')

const { MongoClient, ServerApiVersion } = require("mongodb")

const mongoURI = process.env.mongo_URI
const client = new MongoClient(mongoURI,  {
        serverApi: {
            version: ServerApiVersion.v1,
            strict: true,
            deprecationErrors: true,
        }
    }
)

async function connectToMongodb() {
    try {
        // Connect the client to the server
        await client.connect()
        console.log("You successfully connected to MongoDB!")
    } catch(e) {
        console.log('error!!!!')
        console.log(e)
    }
}


const dbusers = client.db('messaging_app').collection('users')
const dbmessages = client.db('messaging_app').collection('messages')


app.get('/',async(req,res)=>{
    try {
        if(!req.cookies?.user){
            return res.redirect('/login')
        }
        const user =await dbusers.findOne(req.cookies.user)
        if(!user){
            return res.redirect('/login')
        }
        const usersList = []
        users = await dbusers.find()
        await users.forEach((i)=>{
            usersList.push(i)
        })
        return res.render('home',{users:usersList,user:req.cookies.user.username,id:req.cookies.user.id})
    } catch(e) {
        console.log('something went wrong!!!!')
        console.log(e)
    }
})

app.get('/register',(req,res)=>{
    return res.render('register')
})

app.post('/register',async(req,res)=>{
    try {
        const {name,username,password} = req.body
        await dbusers.insertOne({
            id:Date.now().toString(),
            name:name,
            username:username,
            password:password
        })
        return res.redirect('/login')
    } catch(e) {
        console.log('something went wrong!!!!')
        console.log(e)
    }
})

app.get('/login',(req,res)=>{
    return res.render('login',{msg:''})
})

app.post('/login',async(req,res)=>{
    try {
        const {username,password} = req.body
        const user =await dbusers.findOne({username:username,password:password})
        if(!user){
            return res.render('login',{msg:'Incorrect username or password!!!'})
        }
        res.cookie('user',{username:user.username,id:user.id},{httpOnly:true})
        return res.redirect('/')
    } catch(e) {
        console.log('something went wrong!!!!')
        console.log(e)
    }
})

app.get('/chat',async(req,res)=>{
    try {
        if(!(req.query?.reciever)){
            return res.redirect('/login')
        }
        const {me,reciever}=req.query
        const messageslist = []
        const messages = await dbmessages.find()
        await messages.forEach((i)=>{
                messageslist.push(i)
        })
        
        return res.render('chat',{messages:messageslist,reciever,me:req.cookies.user.username})
    } catch(e) {
        console.log('something went wrong!!!!')
        console.log(e)
    }

})

app.post('/chat',async(req,res)=>{
    try {
        const {reciever,text} = req.body
        const sender = req.cookies.user.username
        await dbmessages.insertOne({
            id:Date.now().toString(),
            sender,
            reciever,
            text
        }) 
        return res.redirect(`/chat?reciever=${reciever}`)
    } catch(e) {
        console.log('something went wrong!!!!')
        console.log(e)
    }
})

app.get('/logout',(req,res)=>{
    return res.clearCookie('user').redirect('/login')
})

app.listen(3000,()=>{
    connectToMongodb()
    return console.log('messaging app started!!!')
})