# Vela.online Backend API

Backend API for vela.online - Car Credit Platform with Asset Tokenization (NFT)

## Tech Stack

- **Runtime:** Node.js 18+
- **Framework:** Express.js + TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** JWT + Google OAuth
- **Blockchain:** Ethers.js + Web3.js (Polygon)
- **File Storage:** AWS S3 / Local
- **Real-time:** Socket.io
- **Caching:** Redis
- **External APIs:** Telegram Bot, IPFS, Payment Gateway

## Features

- ✅ Multi-role authentication (Buyer, Showroom, Admin, Investor)
- ✅ Google OAuth integration
- ✅ Showroom registration & verification
- ✅ Car inventory management
- ✅ Credit application workflow
- ✅ BI Checking system
- ✅ Asset tokenization (NFT)
- ✅ NFT marketplace
- ✅ Dividend distribution
- ✅ Investor KYC
- ✅ Wallet connection
- ✅ Real-time notifications
- ✅ Telegram admin notifications
- ✅ File upload (KTP, documents, photos)

## Prerequisites

- Node.js 18 or higher
- PostgreSQL 14 or higher
- Redis (optional, for caching)
- AWS Account (for S3) or local storage
- Google Cloud Console project (for OAuth)
- Telegram Bot Token (for notifications)
- Infura/Pinata account (for IPFS)

## Installation

1. Clone the repository
```bash
cd backend
```

2. Install dependencies
```bash
npm install
```

3. Setup environment variables
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Setup database
```bash
# Create PostgreSQL database
createdb kreditmobil

# Run migrations
npm run prisma:migrate

# Generate Prisma Client
npm run prisma:generate

# Seed database (optional)
npm run prisma:seed
```

5. Run development server
```bash
npm run dev
```

Server will run on http://localhost:5000

## Project Structure

```
backend/
├── prisma/
│   ├── schema.prisma          # Database schema
│   ├── seed.ts                # Database seeder
│   └── migrations/            # Migration files
├── src/
│   ├── index.ts               # Entry point
│   ├── app.ts                 # Express app setup
│   ├── server.ts              # HTTP server
│   ├── config/                # Configuration files
│   │   ├── database.ts
│   │   ├── jwt.ts
│   │   └── upload.ts
│   ├── middleware/            # Express middlewares
│   │   ├── auth.ts
│   │   ├── error.ts
│   │   ├── validate.ts
│   │   └── upload.ts
│   ├── routes/                # API routes
│   │   ├── index.ts
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   ├── showroom.routes.ts
│   │   ├── car.routes.ts
│   │   ├── credit.routes.ts
│   │   ├── tokenization.routes.ts
│   │   ├── nft.routes.ts
│   │   └── dividend.routes.ts
│   ├── controllers/           # Route controllers
│   ├── services/              # Business logic
│   ├── models/                # Data models
│   ├── utils/                 # Utility functions
│   ├── validations/           # Request validators
│   ├── types/                 # TypeScript types
│   └── blockchain/            # Blockchain integration
│       ├── contracts/         # Smart contracts
│       ├── web3.service.ts
│       └── ipfs.service.ts
├── uploads/                   # Local file uploads
├── tests/                     # Test files
├── package.json
├── tsconfig.json
└── .env
```

## API Documentation

### Base URL
```
Development: http://localhost:5000/api/v1
Production: https://api.vela.online/api/v1
```

### Authentication Endpoints

- `POST /auth/google` - Google OAuth login
- `POST /auth/logout` - Logout
- `GET /auth/me` - Get current user
- `POST /auth/refresh` - Refresh token

### User Endpoints

- `GET /users/profile` - Get user profile
- `PUT /users/profile` - Update profile
- `POST /users/upload-photo` - Upload profile photo

### Showroom Endpoints

- `POST /showrooms/register` - Register showroom
- `GET /showrooms` - List showrooms
- `GET /showrooms/:id` - Get showroom detail
- `PUT /showrooms/:id` - Update showroom
- `POST /showrooms/:id/approve` - Approve (admin)
- `POST /showrooms/:id/reject` - Reject (admin)

### Car Endpoints

- `GET /cars` - List cars (with filters)
- `GET /cars/:id` - Get car detail
- `POST /cars` - Add car (showroom)
- `PUT /cars/:id` - Update car
- `DELETE /cars/:id` - Delete car
- `POST /cars/:id/images` - Upload car images

### Credit Application Endpoints

- `POST /credit-applications` - Submit application
- `GET /credit-applications` - List applications
- `GET /credit-applications/:id` - Get detail
- `PUT /credit-applications/:id/status` - Update status

### BI Checking Endpoints

- `POST /bi-checkings` - Submit BI check
- `GET /bi-checkings` - List BI checks (admin)
- `PUT /bi-checkings/:id/review` - Review BI check (admin)
- `POST /bi-checkings/:id/upload-ktp` - Upload KTP

### Tokenization Endpoints

- `POST /tokenizations` - Create tokenization
- `GET /tokenizations` - List tokenizations
- `GET /tokenizations/:id` - Get detail
- `POST /tokenizations/:id/approve` - Approve (admin)
- `POST /tokenizations/:id/mint` - Mint NFTs

### NFT Marketplace Endpoints

- `GET /marketplace/tokens` - List available tokens
- `GET /marketplace/tokens/:id` - Get token detail
- `POST /marketplace/buy` - Buy token
- `POST /marketplace/list` - List token for sale
- `DELETE /marketplace/listing/:id` - Delist token

### Dividend Endpoints

- `POST /dividends` - Create dividend
- `GET /dividends/tokenization/:id` - Get dividends
- `POST /dividends/:id/calculate` - Calculate distribution
- `POST /dividends/:id/distribute` - Distribute dividends
- `GET /dividends/investor/:userId` - Get investor dividends

### Investor Endpoints

- `POST /investors/kyc` - Submit KYC
- `GET /investors/portfolio` - Get portfolio
- `GET /investors/transactions` - Get transactions
- `POST /investors/wallet` - Connect wallet

## Database Schema

See `prisma/schema.prisma` for complete schema.

Key models:
- User (4 roles: BUYER, SHOWROOM, ADMIN, INVESTOR)
- Showroom
- Car
- CreditApplication
- BIChecking
- Tokenization
- NFTToken
- TokenTransaction
- Dividend
- DividendPayment
- InvestorKYC
- Wallet
- Notification

## Scripts

```bash
# Development
npm run dev              # Run dev server with hot reload

# Build
npm run build            # Compile TypeScript to JavaScript
npm start                # Run production server

# Database
npm run prisma:generate  # Generate Prisma Client
npm run prisma:migrate   # Run migrations
npm run prisma:studio    # Open Prisma Studio
npm run prisma:seed      # Seed database
npm run prisma:reset     # Reset database

# Testing
npm test                 # Run tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Generate coverage report

# Linting
npm run lint             # Run ESLint
```

## Environment Variables

See `.env.example` for all required environment variables.

Critical variables:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret for JWT tokens
- `GOOGLE_CLIENT_ID` - Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth secret
- `TELEGRAM_BOT_TOKEN` - Telegram bot token
- `AWS_*` - AWS S3 credentials
- `BLOCKCHAIN_RPC_URL` - Polygon RPC endpoint
- `PRIVATE_KEY` - Wallet private key for contract deployment

## Deployment

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong `JWT_SECRET`
- [ ] Configure production database
- [ ] Setup AWS S3 bucket
- [ ] Configure CORS origins
- [ ] Enable rate limiting
- [ ] Setup monitoring (Sentry)
- [ ] Configure SSL certificates
- [ ] Setup backup strategy
- [ ] Configure logging
- [ ] Test all endpoints

### Deploy to Vercel/Railway/Render

1. Connect repository
2. Set environment variables
3. Configure build command: `npm run build`
4. Configure start command: `npm start`
5. Deploy

## License

MIT

## Support

For support, email support@vela.online or create an issue.
