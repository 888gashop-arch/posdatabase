# 🛒 POS Grocery System with GitHub Database - Setup Guide

## 📋 Overview
Complete Point of Sale system for grocery stores with cloud backup via GitHub.

## ✨ Features Included

### 1. 💰 Sales Module
- Product search by name or barcode
- Add to cart functionality
- Stock validation (prevents overselling)
- Calculate total with Philippine Peso (₱)
- Process payments with change calculation
- Auto-sync to GitHub after each sale

### 2. 📦 Product Management
- Add new products with:
  - Name, Price, Stock quantity
  - Barcode number
  - Category
  - Expiry date
- Edit product details
- Update stock levels
- Delete products

### 3. 📊 Inventory Tracking
- **Expiry Management:**
  - Red alert for expired products
  - Orange warning for products expiring within 30 days
  - Days remaining countdown
- **Stock Alerts:**
  - Low stock warnings (≤20 items)
  - Out of stock indicators
- **Inventory Summary:**
  - Total products count
  - Total stock value in ₱
  - Total items in inventory

### 4. 📈 Daily Sales Report
- Today's total sales
- Number of transactions
- Average transaction value
- Detailed transaction history with timestamps
- Print receipt for any transaction

### 5. 💵 Financial Reports
- Monthly sales totals
- Total transactions count
- Inventory value
- Sales breakdown by category
- Top 5 selling products

### 6. ☁️ GitHub Cloud Sync
- **Automatic backup** after each sale
- **Manual upload** to GitHub
- **Manual download** from GitHub
- **Multi-device access** to same data
- **Version history** in GitHub

### 7. 🖨️ Bluetooth Printing
- Print receipts via Bluetooth printer
- Fallback text receipt display
- Formatted receipt with:
  - Store header
  - Date/time
  - Itemized list
  - Total, paid amount, change
  - Thank you message

## 🚀 How to Setup GitHub Integration

### Step 1: Create GitHub Account
1. Go to https://github.com
2. Click "Sign up"
3. Follow registration process

### Step 2: Create Repository
1. Click "+" → "New repository"
2. Name it: `pos-database` (or any name)
3. Set to **Private** (recommended for business data)
4. Click "Create repository"

### Step 3: Generate Personal Access Token
1. Click your profile picture → Settings
2. Scroll down → Developer settings
3. Personal access tokens → Tokens (classic)
4. Click "Generate new token (classic)"
5. Give it a name: "POS System"
6. Check the box for **repo** (full control of private repositories)
7. Scroll down and click "Generate token"
8. **IMPORTANT:** Copy the token immediately (it won't be shown again)
   - Format: `ghp_xxxxxxxxxxxxxxxxxxxx`

### Step 4: Configure in POS App
1. Open the POS app
2. Go to **GitHub Sync** tab
3. Enter:
   - **GitHub Username:** your-username
   - **Repository Name:** pos-database
   - **Personal Access Token:** paste the token you copied
4. Click "Save Configuration"

### Step 5: Upload Your Data
1. Click "Upload to GitHub"
2. Wait for confirmation
3. Check your GitHub repository - you'll see `pos-database.json`

## 📱 How to Use the POS System

### Making a Sale
1. Go to **Sales** tab
2. Search or click products to add to cart
3. Adjust quantities if needed
4. Click "Complete Sale"
5. Enter amount paid
6. System calculates change
7. Data automatically syncs to GitHub

### Adding Products
1. Go to **Products** tab
2. Click "Add Product"
3. Enter all details:
   - Name
   - Price (in Pesos)
   - Stock quantity
   - Barcode
   - Category
   - Expiry date (YYYY-MM-DD format)
4. Product is saved and synced

### Checking Inventory
1. Go to **Inventory** tab
2. View:
   - Expired products (red)
   - Expiring soon products (orange)
   - Low stock items (yellow)
   - Inventory summary

### Viewing Reports
1. **Daily Report** tab:
   - See today's sales
   - View all transactions
   - Print receipts

2. **Financial** tab:
   - Monthly totals
   - Category breakdown
   - Top sellers

### Syncing Data
1. **Automatic:** Data uploads after each sale
2. **Manual Upload:** Click "Upload to GitHub" in GitHub Sync tab
3. **Manual Download:** Click "Download from GitHub" to restore data

## 🔄 Multi-Device Usage

### Setup on Second Device
1. Open POS app on new device
2. Configure GitHub (same username, repo, token)
3. Click "Download from GitHub"
4. All data will be restored

### Best Practices
- Upload data regularly from main device
- Download data when opening on another device
- Last write wins if editing on multiple devices
- Check "Last synced" timestamp in header

## 📋 Database Structure

Your GitHub repository will contain `pos-database.json` with:

```json
{
  "products": [
    {
      "id": 1234567890,
      "name": "Rice 25kg",
      "price": 1250,
      "stock": 50,
      "barcode": "001",
      "category": "Grains",
      "expiry": "2025-12-31"
    }
  ],
  "transactions": [
    {
      "id": 1234567890,
      "date": "2025-02-10T10:30:00.000Z",
      "items": [...],
      "total": 500,
      "amountPaid": 1000,
      "change": 500
    }
  ],
  "lastUpdated": "2025-02-10T10:30:00.000Z",
  "version": "1.0"
}
```

## 🛡️ Security Best Practices

1. **Token Security:**
   - Never share your personal access token
   - Use a dedicated token for POS only
   - Regenerate token if compromised

2. **Repository Privacy:**
   - Keep repository private
   - Don't share repository link publicly
   - Only give access to trusted team members

3. **Data Backup:**
   - Upload data daily
   - Keep GitHub repository as backup
   - Export data periodically

## 🐛 Troubleshooting

### "Upload failed" error
- **Check:** Internet connection
- **Check:** Token is correct (regenerate if needed)
- **Check:** Repository name is exact
- **Check:** Username is correct

### "File not found" when downloading
- **Solution:** Upload data first before downloading
- **Solution:** Check repository has `pos-database.json` file

### Data not syncing
- **Check:** GitHub configuration is saved
- **Check:** Green cloud icon in header
- **Check:** Click manual upload to force sync

### Bluetooth printing not working
- **Solution:** App will show text receipt as fallback
- **Note:** Bluetooth requires compatible ESC/POS printer

## 💡 Tips for Daily Use

1. **Start of Day:**
   - Check inventory for expired/expiring products
   - Download latest data from GitHub
   - Review low stock items

2. **During Sales:**
   - Verify stock before adding to cart
   - Check expiry dates on products
   - Print receipts for customers

3. **End of Day:**
   - Review daily sales report
   - Upload final data to GitHub
   - Plan restocking for low inventory

4. **Monthly:**
   - Review financial reports
   - Analyze top sellers
   - Remove expired products
   - Update prices if needed

## 📞 Feature Highlights

✅ **Philippine Peso (₱)** throughout the app
✅ **Expiry date tracking** with alerts
✅ **Low stock warnings**
✅ **Bluetooth receipt printing**
✅ **Cloud backup** via GitHub
✅ **Multi-device sync**
✅ **Daily & Monthly reports**
✅ **Category-based analytics**
✅ **Real-time stock updates**
✅ **Automatic data backup** after sales

## 🎯 Getting Started Checklist

- [ ] Create GitHub account
- [ ] Create private repository
- [ ] Generate personal access token
- [ ] Configure GitHub in app
- [ ] Add your products
- [ ] Make a test sale
- [ ] Check data uploaded to GitHub
- [ ] Print a test receipt
- [ ] Review reports

---

**Your data is safe!** 
- Stored locally in browser
- Backed up to GitHub cloud
- Accessible from any device
- Protected by private repository

**Ready to start?** Open the app and begin in the Sales tab!
