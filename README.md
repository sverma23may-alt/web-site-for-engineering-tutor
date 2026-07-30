# Engineering Tutor

An interactive online platform for engineering students providing courses, certifications, and resources.

## Tech Stack
- **Backend:** Node.js, Express
- **Frontend:** HTML, CSS, JavaScript (Bootstrap 5)
- **Payments:** Razorpay

## Folder Structure
```
project-root/
│
├── public/                 # Static assets (HTML, CSS, JS, Images)
│   ├── index.html          # Main landing page
│   ├── admin.html          # Admin dashboard
│   ├── css/                # Stylesheets
│   ├── js/                 # Client-side JavaScript
│   └── 404.html            # 404 Error page
│
├── data/                   # JSON data storage
│   ├── content.json        # Content store for courses
│   ├── certificates.json   # Certificates records
│   ├── leaves.json         # Leaves records
│   └── receipts.json       # Receipts records
│
├── server.js               # Main Express application server
├── package.json            # Node.js dependencies
├── .env                    # Environment variables (secrets)
└── README.md               # Project documentation
```

## Setup Instructions
1. Install dependencies:
   ```bash
   npm install
   ```
2. Set up environment variables by creating a `.env` file in the root directory (see security notes below).
3. Start the server:
   ```bash
   npm start
   ```
   Or for development mode (if using nodemon):
   ```bash
   npm run dev
   ```

## Deployment Guide (Render.com)
1. Push your code to a GitHub repository.
2. In Render, create a new "Web Service".
3. Connect your GitHub repository.
4. Set the **Build Command** to `npm install`.
5. Set the **Start Command** to `npm start`.
6. Add the necessary Environment Variables (see `.env` setup below) in the Render dashboard.

## Security Notes
- **Never commit `.env` or any secret keys to version control.**
- Ensure that your `.env` file is included in `.gitignore`.
- Required Environment Variables:
  - `PORT`: Server port (optional, defaults to 3000)
  - `RAZORPAY_KEY_ID`: Razorpay public key
  - `RAZORPAY_SECRET_KEY`: Razorpay secret key
  - `ADMIN_PASSWORD`: Password for the admin dashboard
  - `RAZORPAY_MODE`: `test` or `live`
  - `CLIENT_ORIGIN`: Allowed origins for CORS (defaults to `*`)

## Admin Dashboard
- Accessible at `/admin.html`.
- Allows authorized personnel to update content and manage records.
- Authenticated via a simple token system using the `ADMIN_PASSWORD`.

## API Endpoints
- **Public:**
  - `GET /api/config`: Retrieves public configuration.
  - `GET /api/content`: Fetches site content.
  - `GET /api/certificate/:id`: Verifies a certificate.
  - `GET /api/receipt/:id`: Verifies a receipt.
  - `POST /api/order`: Creates a Razorpay order.
  - `POST /api/verify`: Verifies a Razorpay payment signature.
  - `GET /api/health`: Application health check.

- **Admin (Requires Authentication):**
  - `POST /api/admin/login`: Login to receive token.
  - `POST /api/admin/logout`: Logout and invalidate token.
  - `GET /api/admin/content`: Get current content.
  - `PUT /api/admin/content`: Update content.
  - `PUT /api/admin/course/:slug`: Update a specific course.
  - `GET /api/admin/certificates`: Fetch certificates.
  - `POST /api/admin/certificates`: Add a certificate.
  - `DELETE /api/admin/certificates/:id`: Delete a certificate.
  - (Similar GET/POST/DELETE endpoints for `leaves` and `receipts`)
