import express from 'express'
require('dotenv').config()
import {sequelize, dbConnection } from './db'
import session from 'express-session'
import cors from 'cors'
import bodyParser from 'body-parser'
import fileUpload from 'express-fileupload'
import morgan from 'morgan'
import fs from 'fs'
import path from 'path'
import { synchronization } from './synchronization'
import http from 'http'
import { body, query } from 'express-validator/'
import { getUser, login, logout, register } from './controllers/userController'
import { createStaff, getStaff, getStaffs, updateStaff } from './controllers/staffController'
import { Server } from 'socket.io'
import { notificationSeen, toGroup } from './controllers/notificationController'
import { seeding } from './seed'
import { createBuilding, deleteBuilding, getBuildings, updateBuilding, createUnit, deleteUnit, getUnits, updateUnit } from './controllers/propertyController'
import { createTenant, getTenants, createContract, getContracts, terminateContract } from './controllers/tenantController'
import { generateMonthlyRent, getPayments, recordPayment, calculateLateFees, getInvoice } from './controllers/paymentController'
import { recordReading, getUtilities } from './controllers/utilityController'
import { getDashboardStats, getBuildingPerformance } from './controllers/reportController'
import { getExpenses, recordExpense } from './controllers/expenseController'
import { generateMonthlyPayroll, getSalaries, paySalary } from './controllers/staffController'
import { getMySubscription } from './controllers/subscriptionController'
import { createCheckoutSession, stripeWebhook } from './controllers/paymentIntegrationController'

const app = express()
const server = http.createServer(app)

const io = new Server(server, {
    cors: {
        origin: ["http://localhost:3000", "http://localhost:5173", "http://192.168.100.23:3000", "http://192.168.100.4:3000"],
        methods: ["GET", "POST"],
        credentials: true,
    }
})

io.on('connection', (socket) => { console.log('Notifier Connected');
  console.log(socket.id)
})

const port = process.env.NODE_LOCAL_PORT

dbConnection().then(async () => {
    console.log('Database Connected')
    await synchronization()
    await seeding()
}).catch((err) => {
    console.log("Db Connecting Error: "+ err)
})

const SequelizeStore = require('connect-session-sequelize')(session.Store)

app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:5173", "http://192.168.100.23:3000", "http://192.168.100.4:3000"],
    methods: ["GET", "POST", "DELETE", "UPDATE", "PUT", "PATCH"],
    credentials: true,
  })
)

// --- For Production ---
// app.set("trust proxy", "loopback");

const sessinoMiddleware = session({
    secret: process.env.COOKIE_SECRET,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      maxAge: 180000,
      // --- For Production ---
      // secure: process.env.NODE_ENV === "production",
      // sameSite: process.env.NODE_ENV === "production" ? "none" : false,
      // httpOnly: true,
    },
    name: "CookieName",
    store: new SequelizeStore({
      db: sequelize,
    }),
  })

app.use(sessinoMiddleware);

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(fileUpload({
    createParentPath: true
}))

if(!fs.existsSync(path.join(__dirname, "../Logs")))
    fs.mkdir("./Logs", (err) => {
        if(err) console.log(err)
    })

if(!fs.existsSync(path.join(__dirname, "../uploads")))
    fs.mkdir("./uploads", (err) => {
        if(err) console.log(err)
    })

// uses for log on file

// var accessStream = fs.createWriteStream(path.join(__dirname, "../Logs/access.log"), {
//   flags: "a",
// });

// app.use(morgan("combined", { stream: accessStream }));
app.use(morgan("combined"));
app.use("/uploads", express.static("uploads"));

app.get('/', (req, res) => {
  res.send('🏢 Commercial Property ERP System API is running...')
})

app.post('/togroup', 
    (req, res) => {
      toGroup(req, res, io)
    }
)

app.post(
  '/notification/seen',
  query('id', "Id is required").notEmpty(),
  notificationSeen
)

app.post(
  '/login',
  body("emailorPhone", "Email or Phone is Required!").notEmpty(),
  body("password", "Password is Required!").notEmpty(),
  login
)

app.post(
  "/user/register",
  body("email")
    .notEmpty()
    .withMessage("Email is Required!")
    .bail()
    .isEmail()
    .withMessage("Invalid Email"),
  body("phoneNumber", "Phone Number must be like `0(9/7)xxxxxxxx`")
    .optional()
    .custom((value) => {
      const phoneRegex = /^0(9|7)\d{8}$/;
      return phoneRegex.test(value);
    }),
  body("password", "Password is Required!")
    .notEmpty()
    .bail()
    .custom((value) => {
      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
      return passwordRegex.test(value);
    })
    .withMessage(
      "Password must be minimum eight characters, at least one uppercase letter, one lowercase letter, one number and one special character"
    ),
  body("confirmPassword", "Confirm Password must be same to Password!")
    .if(body("password").exists())
    .custom((value, { req }) => value === req.body.password),
  body("roleId").notEmpty().withMessage("Role is required"),
  body("staffId").notEmpty().withMessage("Staff is required"),
  register
);

app.get("/user", getUser);

app.post("/logout", logout);

app.get('/staffs', getStaffs)
app.get('/staff', query("id", "Id can't be empty").notEmpty(), getStaff)

app.post('/staff',
  body('firstName').notEmpty().withMessage("First Name is required"),
  body("phoneNumber", "Phone Number must be like `0(9/7)xxxxxxxx`")
    .optional()
    .custom((value) => {
      const phoneRegex = /^0(9|7)\d{8}$/;
      return phoneRegex.test(value);
    }),
  createStaff
)

app.put('/staff',
  body('id').notEmpty().withMessage("Id is required"),
  (req, res) => {
    updateStaff(req, res, io)
  }
)

// Property Routes
app.get('/buildings', getBuildings)
app.post('/buildings', createBuilding)
app.put('/buildings/:id', updateBuilding)
app.delete('/buildings/:id', deleteBuilding)

app.get('/units', getUnits)
app.post('/units', createUnit)
app.put('/units/:id', updateUnit)
app.delete('/units/:id', deleteUnit)

// Tenant & Contract Routes
app.get('/tenants', getTenants)
app.post('/tenants', createTenant)
app.get('/contracts', getContracts)
app.post('/contracts', createContract)
app.put('/contracts/:id/terminate', terminateContract)

// Payment Routes
app.get('/payments', getPayments)
app.post('/payments', recordPayment)
app.post('/payments/generate-rent', generateMonthlyRent)
app.post('/payments/calculate-late-fees', calculateLateFees)
app.get('/payments/:id/invoice', getInvoice)

// Utility Routes
app.get('/utilities', getUtilities)
app.post('/utilities/reading', recordReading)

// Report & Dashboard Routes
app.get('/dashboard/stats', getDashboardStats)
app.get('/reports/buildings', getBuildingPerformance)

// Expense Routes
app.get('/expenses', getExpenses)
app.post('/expenses', recordExpense)

// HR Payroll Routes
app.get('/salaries', getSalaries)
app.post('/salaries/generate-payroll', generateMonthlyPayroll)
app.put('/salaries/:id/pay', paySalary)

// Subscription Routes
app.get('/subscription/my', getMySubscription)

// Stripe Payment Routes
app.post('/checkout/session', createCheckoutSession)
app.post('/webhook/stripe', express.raw({ type: 'application/json' }), stripeWebhook)

server.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`)
})